---
name: leaving-pr-comments
description: Format and check a comment before posting it on GitHub for Niklas. Use for every pull request or issue comment, review reply and written dismissal.
---

# Leaving PR comments

Start each comment with this note, so readers know an agent wrote it:

```md
> [!NOTE]
> 🤖 **<model> responding on behalf of <Niklas's GitHub login>**

The comment starts here.
```

Use the model name the harness reports, or the harness name when it reports none. Leave the note out of pull request descriptions, commit messages and text Niklas asked to post word for word.

## Write it

Apply [human-writing](../human-writing/SKILL.md). Lead with the conclusion, then name the code, check or reproduction behind it. Keep it short, and separate what you verified from what you think.

Replies to people who contribute to Niklas's repositories also follow "Reply to contributors" in the [git reference](../niklas-preferences/references/git.md#reply-to-contributors): thank them first and name what helped.

## Post it

1. Check the whole comment, with quotes and attachments, for secrets and private details.
2. Post it, and confirm that GitHub returned its link.
3. Resolve a review thread only after its reply is posted.

Adapted from [t3dotgg/tstack](https://github.com/t3dotgg/tstack) at `b4260d8` (MIT, see [LICENSE](LICENSE)).
