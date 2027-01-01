#!/usr/bin/env python3
"""Archive a reviewed list of Gmail threads through Google's gwscli.

gwscli asks for approval on every change, and only the user may answer. This script
never decides: it passes on an answer the user gave to one exact list.

  gmail_archive.py plan QUERY [-o plan.json]   write every matching thread to a plan
  gmail_archive.py show plan.json              print the list and its approval code
  gmail_archive.py check plan.json             compare each prompt with the plan, change nothing
  gmail_archive.py apply plan.json --user-allowed-once CODE

The code is a hash of the list, so changing the plan voids the answer. Before answering a
prompt, the script compares its sender and subject with the plan. On any difference it
answers DENY_ONCE and stops.
"""
import argparse
import hashlib
import json
import subprocess
import sys
import threading
from concurrent.futures import ThreadPoolExecutor

WORKERS = 8
PROMPT_END = "(Options:"
TIMEOUT = 60


def die(message):
    sys.exit(f"error: {message}")


def gws(*args):
    run = subprocess.run(["gwscli", "gmail", *args], stdin=subprocess.DEVNULL,
                         capture_output=True, text=True, timeout=TIMEOUT)
    if run.returncode != 0:
        die(f"gwscli {args[0]} failed: {run.stderr.strip()[-300:]}")
    return json.loads(run.stdout)


def search(query):
    threads, token = [], None
    while True:
        page = gws("search_threads", f"--query={query}", "--pageSize=50",
                   *([f"--pageToken={token}"] if token else []))
        threads += page.get("threads", [])
        token = page.get("nextPageToken")
        if not token:
            return threads


def load(path):
    with open(path, encoding="utf-8") as file:
        plan = json.load(file)
    ids = [item["threadId"] for item in plan]
    if not ids or len(ids) != len(set(ids)):
        die("the plan is empty or lists a thread twice")
    return plan


def code(plan):
    rows = sorted([i["threadId"], i["sender"], i["subject"]] for i in plan)
    return hashlib.sha256(json.dumps(rows).encode()).hexdigest()[:12]


def plain(text):
    """Letters and digits only: gwscli escapes Markdown and disguises addresses."""
    return "".join(c for c in text.casefold() if c.isalnum())


def field(prompt, name):
    for line in prompt.splitlines():
        if line.startswith(f"**{name}:**"):
            return line.split(":**", 1)[1]
    return None


def same(shown, expected):
    """gwscli cuts long subjects and ends them with an ellipsis."""
    start, full = plain(shown), plain(expected)
    if shown.strip().endswith("…") and len(start) >= 40:
        return full.startswith(start)
    return start == full


def mismatch(prompt, item):
    for name, key in (("From", "sender"), ("Subject", "subject")):
        shown = field(prompt, name)
        if shown is None or not same(shown, item[key]):
            return f"{name} is {shown!r}, the plan says {item[key]!r}"
    return None


def archive(item, allow, stop):
    """Return (state, detail). Without `allow`, every prompt is answered with DENY_ONCE."""
    if stop.is_set():
        return "skipped", ""
    process = subprocess.Popen(
        ["gwscli", "gmail", "unlabel_thread", f"--threadId={item['threadId']}", "--labelIds=INBOX"],
        stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    timer = threading.Timer(TIMEOUT, process.kill)
    timer.start()
    try:
        prompt = ""
        while PROMPT_END not in prompt:
            char = process.stderr.read(1)
            if not char:
                # No prompt: Google changed its policy, or the call failed.
                if process.wait() == 0:
                    return "archived", "without a prompt"
                stop.set()
                return "failed", prompt.strip()[-200:]
            prompt += char
        problem = mismatch(prompt, item)
        answer = "ALLOW_ONCE" if allow and not problem else "DENY_ONCE"
        if problem and allow:
            stop.set()
        _, rest = process.communicate(answer + "\n")
        if problem:
            return "mismatch", problem
        if not allow:
            return "matches", ""
        if process.returncode != 0:
            stop.set()
            return "failed", rest.strip()[-200:]
        return "archived", ""
    finally:
        timer.cancel()


def in_inbox(item):
    thread = gws("get_thread", f"--threadId={item['threadId']}", "--messageFormat=MINIMAL")
    return any("INBOX" in message.get("labelIds", []) for message in thread["messages"])


def run(plan, allow):
    stop, counts = threading.Event(), {}
    with ThreadPoolExecutor(WORKERS) as pool:
        for item, (state, detail) in zip(plan, pool.map(lambda i: archive(i, allow, stop), plan)):
            counts[state] = counts.get(state, 0) + 1
            if detail:
                print(f"{state}: {item['threadId']} {item['subject'][:60]}: {detail}")
    print(", ".join(f"{n} {state}" for state, n in sorted(counts.items())))
    return counts


def main():
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest="command", required=True)
    plan_args = commands.add_parser("plan")
    plan_args.add_argument("query")
    plan_args.add_argument("-o", "--output", default="plan.json")
    for name in ("show", "check", "apply"):
        sub = commands.add_parser(name)
        sub.add_argument("plan")
        if name == "apply":
            sub.add_argument("--user-allowed-once", metavar="CODE", required=True)
    args = parser.parse_args()

    if args.command == "plan":
        plan = []
        for thread in search(args.query):
            # The prompt shows the thread's first message.
            first = thread["messages"][0]
            plan.append({"threadId": thread["id"], "sender": first["sender"],
                         "subject": first.get("subject", ""), "date": first["date"],
                         "messages": len(thread["messages"])})
        with open(args.output, "w", encoding="utf-8") as file:
            json.dump(plan, file, ensure_ascii=False, indent=1)
        print(f"{len(plan)} threads in {args.output}. Remove what should stay, then run show.")
        return

    plan = load(args.plan)
    if args.command == "show":
        for item in sorted(plan, key=lambda i: i["sender"]):
            print(f"{item['date'][:10]}  {item['sender']}  {item['subject']}")
        print(f"{len(plan)} threads, code {code(plan)}")
    elif args.command == "check":
        sys.exit(0 if run(plan, allow=False) == {"matches": len(plan)} else 1)
    else:
        if args.user_allowed_once != code(plan):
            die("this code belongs to a different list; show the user this one and ask again")
        run(plan, allow=True)
        with ThreadPoolExecutor(WORKERS) as pool:
            left = [i["threadId"] for i, there in zip(plan, pool.map(in_inbox, plan)) if there]
        print(f"still in the inbox: {len(left)}")
        for thread in left:
            print(f"  {thread}")
        sys.exit(1 if left else 0)


if __name__ == "__main__":
    main()
