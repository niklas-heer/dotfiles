# Resolve recipes and traps

Each recipe ran on DaVinci Resolve Studio 21.2.0.6 through the official MCP `run_script`. Recheck a
recipe when `resolve.GetVersionString()` reports a different build.

## Recipes

### Place clips and confirm them

```python
mp = project.GetMediaPool()
project.SetCurrentTimeline(tl)                      # appends go to the current timeline
start = tl.GetStartFrame()
fps = float(clip.GetClipProperty()["FPS"])          # source frames are in the clip's own rate
infos = [{
    "mediaPoolItem": clip,
    "startFrame": int(2 * fps), "endFrame": int(4 * fps),   # end exclusive
    "mediaType": 1, "trackIndex": 1,                         # omit mediaType for video + audio
    "recordFrame": start + 0,                                # absolute timeline frame
}]
placed = mp.AppendToTimeline(infos)
ok = len(placed or []) == len(infos) and all(p.GetDuration() is not None for p in placed)
result = [(i.GetName(), i.GetStart(), i.GetDuration()) for i in tl.GetItemListInTrack("video", 1)]
```

Import with `resolve.GetMediaStorage().AddItemListToMediaPool([path])`, one file per call, after
`mp.SetCurrentFolder(bin)` (it imports into the current bin), and check that exactly one item came
back. Do not use `MediaPool.ImportMedia` on 21.2.0.6: once a timeline has been built in the session
it returns None and Resolve aborts a second later (see the crash notes). Several numbered stills in
one call (`IMG_8946.jpeg`, `IMG_8947.jpeg`) are merged into one image-sequence clip, so never batch
stills. Use `tl.AddTrack("video")` or `tl.AddTrack("audio", "stereo")` before appending to a track
that doesn't exist yet.

### Titles

Give each title its own timeline, then place that timeline like a clip. You choose the track and the
length, and nothing on V1 moves.

```python
mp = project.GetMediaPool()
mp.SetCurrentFolder(titles_bin)                     # timelines land in the current bin
title_tl = mp.CreateEmptyTimeline("title Kapstadt") # None if taken: skip to placing the existing one
project.SetCurrentTimeline(title_tl)
item = title_tl.InsertFusionTitleIntoTimeline("Text+")          # 5 s inside the title timeline
text = list(item.GetFusionCompByIndex(1).GetToolList(False, "TextPlus").values())[0]
text.SetInput("StyledText", "Kapstadt")

project.SetCurrentTimeline(main)
if main.GetTrackCount("video") < 2:
    main.AddTrack("video")
placed = mp.AppendToTimeline([{"mediaPoolItem": title_tl.GetMediaPoolItem(),
                               "startFrame": 0, "endFrame": 50,  # the length you want on main
                               "mediaType": 1, "trackIndex": 2,
                               "recordFrame": main.GetStartFrame() + 12}])
ok = len(placed or []) == 1 and placed[0].GetDuration() is not None
```

A static Text+ title shows for the whole placed length: 8 s placed from a 5 s title stayed visible
to the end. Check with `get_image` on source `timeline`. Every placement of `title Kapstadt` shows
the same text, so use one timeline per distinct title.
`placed[0].GetMediaPoolItem().GetTimeline()` retrieves the title timeline; make it current before
editing it.

### Replace a re-rendered graphic or overlay

Render each revision to a new file (`title-v3.mov`), then call `pool_item.ReplaceClip(path)`. Its
timeline items stay in place.

- `ReplaceClip` changes the pool item, so every timeline that uses it changes. If only one edit should
  change, import the new file as a separate pool item and use it there.
- If you overwrite the same file path, Resolve keeps showing the frames it already cached.

### Copy a grade

Within a project, `source_item.CopyGrades(target_items)` takes a flat list of timeline items and
copies the current node-stack layer's grade to each, replacing theirs.

To carry a grade out of the project, export a DRX still:

```python
resolve.OpenPage("color")
project.SetCurrentTimeline(tl); tl.SetCurrentTimecode(source_timecode)   # playhead on the source clip
still = tl.GrabStill()
project.GetGallery().GetCurrentStillAlbum().ExportStills([still], export_dir, "look", "drx")
target.GetNodeGraph().ApplyGradeFromDRX(drx_path, 0)    # 0 = no keyframes; replaces the grade
```

`ExportStills` picks the file name (for example `look_1.1.1.drx`). List `export_dir` from the shell
and pass that path as `drx_path`.

`Timeline.ApplyGradeFromDRX` no longer exists. If `ExportStills` returns False, stop the DRX
transfer: `ExportCurrentFrameAsStill` only gives a picture, not a grade. Verify with
`describe_grade` and `get_image`. `SetCDL` has no getter, and a `NodeIndex` beyond the graph returns
False.

### Audio levels, transitions, fades, speed

```python
voice_item.SetProperties({"AudioVolume": 0.0})      # dB; GetProperties() lists AudioPan, voice isolation...
music_item.SetProperties({"AudioVolume": -12.0})
item.AddTransition({"type": "Cross Dissolve", "category": "simple",
                    "position": "end", "alignment": "center", "duration": 12})  # None without handles
item.SetFades({"FadeIn": 0, "FadeOut": 10})
item.SetSpeed({"Percentage": 50.0, "RippleTimeline": False})  # keeps the item's duration
```

Track-level effects and EQ are not scriptable.

### Render a range

```python
page = resolve.GetCurrentPage()
before = project.GetCurrentRenderFormatAndCodec()   # no getter exists for the other settings
project.SetCurrentTimeline(tl)
assert project.LoadRenderPreset("H.264 Master")     # resets state an earlier preset left behind
assert project.SetCurrentRenderFormatAndCodec("mp4", "H264")   # ids, not descriptions ("H.264" fails)
s = tl.GetStartFrame()
assert project.SetRenderSettings({"TargetDir": out_dir, "CustomName": "chapter-1 v2",
                                  "SelectAllFrames": False, "MarkIn": s + 25, "MarkOut": s + 74})
job = project.AddRenderJob()
project.StartRendering([job], False)
```

1. Poll `project.GetRenderJobStatus(job)` in short `run_script` calls (`import time` works; pass
   `timeout` up to 60), with an overall deadline that suits the range. The job is finished only when
   `JobStatus` is Complete, Failed or one of the Cancelled states. Read `status.get("Error")` on
   failure. A job still Ready about 10 s after the start did not start. At the deadline, report the
   job and its status, and leave an active job alone.
2. Prove the result with the file: `ffprobe` its streams, frame count and size.
3. Once the job has finished, or never left Ready, clean up: `project.DeleteRenderJob(job)`,
   `project.SetCurrentRenderFormatAndCodec(before["format"], before["codec"])` and
   `resolve.OpenPage(page)`. Tell the user which other Deliver settings changed.

`GetRenderCodecs(fmt)` maps a description to its id, and `GetAudioRenderFormats()` lists the
audio-only formats.

### Test fixture

Generate clips in a scratch directory with ffmpeg: `testsrc2` with `sine` for a moving picture, and
a solid `color=c=red` clip for cache tests. Work in an `_mcp-<topic>` project and delete it afterwards.

## Verified traps (21.2.0.6)

- `hasattr(obj, anything)` is True; calling a made-up method raises TypeError. Use `in dir(obj)`.
- Unknown keys in `SetProperties`/`SetSettings` return False. Inspector keyframes can override a
  property that reads back correctly, so check the frame.
- Clip colours and marker colours are different sets (`ClipColor` and `MarkerColor` in the stubs).
  "Red" fails for a clip and works for a marker. A second marker on an occupied frame returns False.
- In a batch, `StartRendering` returned True while one job stayed Ready. Alone, the same job
  returned False.
- WAV clips report the project frame rate as FPS, and their append frames count in it.
- Split long jobs into calls that each finish well inside the 60 s limit (for example, import
  first, build second), and save after each.
- Naming: `Timeline.SetTrackName(type, index, name)`, `TimelineItem.SetName`, `MediaPoolItem.SetName`
  and `SetClipColor` all work. `MediaPoolItem.SetMetadata` accepts `Description`, `Keywords`,
  `Comments` and `People`; `Characters`, `Cast` and `Subject` return False. `Comments` may already
  hold the camera's text (for example "Apple iOS").
- `Timeline.SetName` returns False for a name containing ":" ("… 12:30"); "… 1230" works.
- Imported WAV clips report an empty `Frames` clip property (`FPS` reads 29.97 on a 29.97
  project). Compute the append range from the file's duration instead.
- Audio items: `SetProperties({"AudioVolume": dB})` reads back through `GetProperties()`, and
  `SetFades({"FadeIn": n, "FadeOut": m})` returns True. `MediaPoolItem.ReplaceClip(path)` swapped
  eight WAV lines for new files with their timeline items kept in place.
- `TimelineItem.SetName` returned False for one of eight identical audio items and that item kept
  showing its media pool clip's name; the cause is unknown. Read names back.
- After a relaunch Resolve sits on "Untitled Project" with the Project Manager open.
  `SaveProject()` there opens a modal "Save Current Project" dialog, and every later script call
  hangs until it times out. `LoadProject` also fails while the dialog is open. Escape closes it
  (`osascript`: activate DaVinci Resolve, then key code 53); then `LoadProject` works. Always
  `LoadProject` before anything else after a launch.
- `raise SystemExit` in a script does not quit Resolve, but the call hangs until its timeout
  instead of returning an error. Raise ordinary exceptions (`RuntimeError`).
- Resolve writes its crashes to `~/Library/Application Support/Blackmagic Design/DaVinci
  Resolve/crash_archive.txt` (`#TIME` per entry), not to macOS's DiagnosticReports, so an empty
  DiagnosticReports proves nothing. `logs/ResolveDebug.txt` is the running session and
  `logs/LogArchive/ResolveDebug_C1.txt` (newest) to `_C4` the sessions before it; their last lines
  show where each stopped. The Resolve symbols in the stacks have offsets of hundreds of KB, so
  names like `UiMpController` are guesses and do not identify the failing call.
- **The crash, found (2026-11-16):** `MediaPool.ImportMedia` on 21.2.0.6, in a session where a
  timeline has been built (`CreateEmptyTimeline`, appends, deletes), returns None for a file, and a
  second later Resolve aborts on a queued UI event: `libc++abi: terminating due to uncaught exception
  of type std::out_of_range: vector` in `logs/ResolveDebug.txt`, SIGABRT in `crash_archive.txt`.
  Reproduced 3 of 3 in a copy of the project (build one chapter, then import another; stills and a
  MOV), deterministic per file, and not cured by waiting 10 s between the calls or by `time.sleep`
  inside the script (scripts run on Resolve's UI thread, so sleeping there blocks the queue too). The
  same sequence through `MediaStorage.AddItemListToMediaPool`, one file per call: 0 of 3, every file
  imported as one item. A fresh session, a fresh launch or the first call after Resolve's idle "sleep
  mode" (logged about 10.5 min after the last activity) did not crash on their own. This explains
  the earlier "rewritten media" crashes too: they all came during imports after builds. Use
  MediaStorage for every import.
- The project's live save (`IsProjectLiveSaveEnabled` in `config.user.xml`) saves after every media
  pool change, over a hundred times a minute during an import stage; harmless, but it fills the log.
- `launch_resolve` can answer "DaVinci Resolve is running" when no Resolve process exists (right after
  a quit or a crash), and the next call then fails with "not running". Check with
  `pgrep -f 'MacOS/Resolve$'`; if it is absent, `open -a "DaVinci Resolve"`, wait about 15 s, then
  `LoadProject`.
- After a crash, Resolve's reporter (`Resolve -reportCrash`) stays up, and an MCP call that was
  waiting on Resolve ignores its own timeout until the reporter exits: two calls with a 60 s
  limit returned after 13 and 61 minutes. On this Mac the `com.niklasheer.resolve-crashguard`
  launch agent quits the reporter within about 7 s. Without it, `pkill -9 -f 'MacOS/Resolve
  -reportCrash'`. Then `launch_resolve` and `LoadProject` first (the Untitled Project trap above).
- **The hang, found (2026-11-22): sound that ffmpeg copied into a derived file.** Two privacy
  copies of iPhone clips (ProRes `.mov` written by ffmpeg 9.0.2 with the original's AAC and 4-channel
  `apple_apac` streams copied in) logged `FeedCache BAIL: firstFramePos past entire request` and
  `IO.Audio | ERROR | Failed to decode clip <path>, track: 1 ... Failed to decode the audio samples`.
  With them on a timeline:
  - switching away from that timeline, a build, and `LoadProject` blocked Resolve's main thread on a
    mutex inside the script call (`sample <pid> 1`: `Fusion::HandleUIEX` ... `mutex lock`);
  - it never returned, and the MCP timeout does not release it: one call waited 61 minutes.

  Taking the two files offline made the timeline switch instant. Picture-only remuxes
  (`ffmpeg -i in -map 0:v -c copy -an out`, frames identical by `framemd5`) fixed it, with each
  clip's sound taken from the original's own pool item. **Rule:** a derived copy that Resolve
  imports has no audio stream (`-an`); its sound comes from the original. AAC-only mp4 copies
  worked before, but the rule applies to every derived copy.
- **Never kill or quit Resolve from an agent**: no `kill`, no `pkill`, no watchdog, no `Quit()`.
  On 2026-11-22 an agent's watchdog `kill -9`'d a hung Resolve three times in eight minutes. That
  throws away unsaved changes, risks the project library, and the user sees the app vanish. If a
  call hangs, stop all Resolve calls, take one `sample <pid> 1` as evidence, check the last lines
  of `logs/ResolveDebug.txt`, and report; the user decides whether to quit Resolve. The crash
  reporter rule above is the one exception, because Resolve has already exited by then.
- Scalable item properties: `Scaling` (`resolve.SCALE_FIT`, `SCALE_FILL`, ...) and
  `DynamicZoomEnabled`/`DynamicZoomEase` set via `SetProperties`; the default dynamic zoom is a
  zoom-out of roughly 15–20 %. Its start and end rectangles are not exposed.
- Stills (JPEG/HEIC photos) report 24 fps, and `Start`/`End` come from the file name's number
  (`IMG_8816.jpeg` starts at frame 8816). `AppendToTimeline` reads `startFrame`/`endFrame` at those
  24 fps, so convert: `end = round(timeline_frames * 24 / timeline_fps)` (a 90-frame hold at 29.97
  lands at 89 frames).
- A freshly imported still ignores `startFrame`/`endFrame` when `recordFrame` is given and gets the
  default still duration (5 s), until its `Out` clip property has been set once:
  `clip.SetClipProperty("Out", "")` before appending makes the range count.
- AI analysis (`AnalyzeForIntellisearch`, `AnalyzeForSlate`) returns False when its Extras pack
  is missing.
- No API creates a project library. `SetCurrentDatabase` only switches, and it closes the open project.

## Reported elsewhere, not yet checked on 21.2

These come from the `samuelgursky/davinci-resolve-mcp` limitations ledger (builds 19.1 to 21.1).
Treat them as hypotheses; once one has been checked on this build, move it to the verified list.

- `SaveProject()` on the never-saved "Untitled Project" can hang on a Save As dialog.
- Closing or deleting a project during a render can wedge rendering until Resolve restarts. Call
  `StopRendering` and wait for it to finish first.
- Opening a page while playback runs can hang later calls.
- Returned items can go stale after destructive edits. Re-fetch them from the track list.
- Placements from an errored append batch can vanish on save. Re-count after saving a large batch.
- A Fusion `SetInput` made between `comp.Lock()` and `Unlock()` can read back without being rendered.
- `GetRenderJobStatus()["JobStatus"]` is localized. The output file is the proof.
- Appending SRT subtitles has crashed Resolve 21.1. Import subtitles through the UI.

## Fades set by script are lost on reload (21.2, found 2026-11-26)

`TimelineItem.SetFades({"FadeIn": n, "FadeOut": n})` works for the running session (`GetFades()` reads it back and a
render shows it), but the values are **not saved**: after `ProjectManager.SaveProject()`, `CloseProject` and
`LoadProject` (no Resolve restart), `GetFades()` reads 0 on every item and renders show titles popping on. A Resolve
relaunch wipes them the same way. Evidence: a save/close/reload test on a real
project, 2026-11-26.

- Treat script-set fades as session-only. Re-apply them (from a timeline dump) right before every render, in the
  same session, and check with a frame of the first fade frame.
- For anything that must persist, use a **transition** instead (verified 2026-11-28, save, `CloseProject`,
  `LoadProject`): `item.AddTransition({"type": "Cross Dissolve", "category": "simple", "position": "start",
  "alignment": "right", "duration": 15})` fades a title in from nothing, and `"position": "end", "alignment": "left"`
  fades it out; both sit inside the item, so no handles are needed, and the frames showed the half-transparent label
  before and after the reload. For audio use `{"category": "audio", "type": "Cross Fade 0 dB"}`: it renders bit-identical to an audio
  `SetFades` fade (+3 dB and -3 dB differ by up to 4.4 dB). A Cross Dissolve matches a video `SetFades` fade within
  about 2 % luminance per frame. The transition is its own item in `GetItemListInTrack`, so track indices shift. Where another item
  butts against the edge on the same track, the transition crosses the two items instead of fading one.
- Audio `SetFades` values are unreliable rather than always lost: on some items they survived three reloads, on others
  they vanished. When converting to transitions, clear them (`SetFades({"FadeIn": 0, "FadeOut": 0})`) so nothing fades
  twice. Tested on all ten timelines of a real project, 2026-11-28 (96 fades, every render matched the
  approved one).

## Insta360 HEVC renders differ slightly between sessions (21.2, 2026-11-28)

Insta360 clips with no grade, Fusion comp, proxy or retime render a few pixels shifted and a touch softer in one session
than another (about 33 dB PSNR between renders of the same timeline); other clips are bit-identical. It is invisible in
playback. When proving a re-render unchanged, compare a short range rendered from both timelines in the same session
instead of against an older render.
