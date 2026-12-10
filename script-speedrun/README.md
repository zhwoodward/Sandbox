# Script Speedrun teacher guide

By Zach Woodward, December 2026.

## What's in this repo

| File | What it's for |
|---|---|
| `script-speedrun-scorm.zip` | The SCORM package. Upload this to Canvas. |
| `google-sheet/Code.gs` and `google-sheet/Dashboard.html` | The optional teacher dashboard (full setup below). |
| `package/` | The same files as the zip, unzipped, if you want to look at or change the code. |

To download: click the green **Code** button, then **Download ZIP**, and unzip it. Upload `script-speedrun-scorm.zip` to Canvas as it is (don't unzip that one).

Script Speedrun takes a student from no topic to a finished 60–90 second news video script in one class period, inside Canvas. It works for grades 8–12 on laptops, Chromebooks, tablets and phones.

## What it is

Students go through 7 short steps, about 35 minutes in all:

1. **Topic:** pick a topic and question four ways: their own idea, a question maker, an AI prompt, or a ready topic with 2 checked sources.
2. **Sources:** find 2 sources and write 2 facts from each.
3. **Points:** choose 3 main points, each backed by a different fact.
4. **Hook:** write a hook and two sentences of background.
5. **Write:** turn each point into spoken lines, with linking phrases so it doesn't say "according to" three times.
6. **Closing:** the takeaway and sign-off.
7. **Your script:** the whole script as an editable document with a time meter, then download as a Word file and submit.

Each step opens with short instructions and an example. The work unlocks after "Got it," and Next stays locked until the step is done. A pulsing marker shows what to do next.

Extras built in: Read this to me, Talk it (dictation), a teleprompter for practice, a copyable AI feedback prompt that coaches without rewriting, and a short review at the end. There are no paid AI features: the AI options are prompts students paste into whatever AI they already use.

## Pick a setup

There are two ways to run it. Both use the same zip file.

|  | Quick setup | Full setup |
| --- | --- | --- |
| Time to set up | About 10 minutes | About 30 minutes |
| Student work saves in Canvas | Yes | Yes |
| Live progress dashboard | No | Yes |
| Hide students by period | No | Yes |
| Submit button links to your Canvas assignment | Only if you edit one file | Yes, set from the dashboard |
| Student reviews of the tool | No | Yes |

If you just want to try it, start with the quick setup. You can switch to the full setup later without students losing anything.

## Quick setup (no tracking)

1. Check that your Canvas course can import SCORM. In your course, open Settings > Navigation and look for **SCORM**. If it isn't there, ask your Canvas admin to turn on the SCORM tool.
2. Open **SCORM** in your course navigation and upload `script-speedrun-scorm.zip`. Leave the zip as it is: don't unzip it.
3. When the upload finishes, choose **Import as graded assignment**. Canvas makes a new assignment for it.
4. Open that assignment and add a short note at the top about what it is and how students turn in their script. Then publish it.
5. Test it with **Student View**: type a little in each step, download the script, and make sure the Word file opens.

In the quick setup the Submit button stays hidden, so tell students where to upload their script. To show the button, follow step 6 of the full setup and leave the url and key empty.

## Full setup (Google Sheet dashboard)

You need the zip plus two code files: `Code.gs` and `Dashboard.html`. You paste them in once, and you don't need to know how to code.

1. **Make the Sheet.** Create a new Google Sheet and name it something like "Script Speedrun tracker". Then open **Extensions > Apps Script**.
2. **Paste the code.** In the Apps Script editor, delete what's in `Code.gs` and paste in all of `Code.gs`. Click **+** next to Files, choose **HTML**, and name it exactly `Dashboard` (the editor adds .html). Paste in all of `Dashboard.html`. Click Save.
3. **Run setup once.** Pick `setup` in the function menu at the top and click **Run**. Google asks for permission the first time. Click through it (choose Advanced, then Go to the project, if you see a warning). Your Sheet now has Students, Settings and Survey tabs, and Settings has a random **Sync key**.
4. **Deploy as a web app.** Click **Deploy > New deployment**, pick the **Web app** type, set **Execute as: Me** and **Who has access: Anyone**, then Deploy. Copy the **Web app URL** (it ends in `/exec`). If "Anyone" isn't offered, your school account blocks it: use a personal Google account or ask your Google admin.
5. **Open the dashboard.** Reload the Sheet. A **Script Speedrun** menu appears: choose **Open dashboard**. Paste your Canvas submission assignment link into the submit link box and save.
6. **Put your settings in the zip.** Unzip `script-speedrun-scorm.zip` and open `config.js` in Notepad or TextEdit. Paste the web app URL between the quotes after `url:`, and the Sync key from the Settings tab after `key:`. Leave `submitUrl` empty (the dashboard sets it). Save the file.
7. **Re-zip it.** Select all the files inside the folder (not the folder itself) and zip them. On Windows: right-click > Send to > Compressed (zipped) folder. On a Mac: right-click > Compress. `imsmanifest.xml` must sit at the top level of the zip, or Canvas rejects it.
8. **Upload to Canvas.** Follow the quick setup with your new zip. Test in Student View, and you should see yourself appear in the dashboard within a few seconds.

If you ever paste in updated code, use **Deploy > Manage deployments**, click the pencil, pick **New version**, and Deploy. That keeps the same URL, so the zip doesn't need to change. Making a brand-new deployment gives you a new URL, and then you'd need to redo steps 6 to 8.

## Using the dashboard

Open it from the Sheet with **Script Speedrun > Open dashboard**. It refreshes every 30 seconds.

- **Step counts** across the top show how many students are on each step, plus how many have downloaded. A pile-up on one step tells you where to help.
- **Student table:** name, progress, current step, topic and question, script length (words and read-aloud time), downloaded, submit, and last active. Last active turns red when a student has been idle for 15 minutes or more and hasn't downloaded yet.
- **View work** opens what the student has written so far, so you can conference without asking them to share a screen.
- **Hide** takes a student off the board without deleting their work. Use it to separate periods: hide everyone shown, then unhide one class. **Show hidden** and **Unhide all** bring them back.
- **Search and sort** by name, step or last active.
- **Submit clicked** means the student opened your Canvas assignment from the button. It doesn't prove they uploaded the file, so check the assignment itself.
- **Student reviews** sums up the end-of-lesson survey: average ratings, the most common answers, and comments. Every response is also in the Survey tab.

The Sheet updates when a student starts, changes steps, pauses typing for about 8 seconds, downloads, submits, and leaves the page.

## Running it in a 35-minute class

Each step shows students roughly how many minutes it should take, with no timers or countdowns:

| Step | Minutes |
| --- | --- |
| 1. Topic | 4 |
| 2. Sources | 11 |
| 3. Points | 7 |
| 4. Hook | 4 |
| 5. Script | 5 |
| 6. Closing | 2 |
| 7. Review and download | 2 |

A plan that has worked:

- **First 3 minutes:** show the start page and the example script. Tell them the finish line: a downloaded script with a hook, three points and a closing, then the Submit button.
- **While they work:** keep the dashboard open. When three or more students sit on the same step, pull them into a quick small group. Sources is the usual slow spot.
- **Stuck on a topic?** Point them to the ready topics. Each one comes with checked sources, so they can go straight to writing.
- **Last 3 minutes:** have everyone download, even if they aren't done. Their work saves in Canvas, so they can come back and finish.

Students can't skip ahead. Next unlocks only when a step is done, so a student who rushes still writes every part.

## Troubleshooting and privacy

- **The download doesn't start.** Some browsers block downloads inside Canvas. Have the student use **Copy script** and paste it into a Google Doc or Word file.
- **Talk it (dictation) doesn't work.** Browsers often block the mic inside Canvas. Use the device's own dictation: Windows key + H on Windows, Search + D on a Chromebook (once dictation is turned on in settings), or the mic on a phone or tablet keyboard.
- **No one shows up in the dashboard.** Check the URL and key in `config.js`, make sure the web app access is set to Anyone, and make sure you re-zipped the files and not the folder.
- **Updating the package.** Canvas can't replace a SCORM package in place. Either delete it and upload the new one before students start (deleting it loses their saved progress in Canvas), or swap the file behind the existing assignment ([UW-Madison KB 77321](https://kb.wisc.edu/page.php?id=77321&no_frill=1) shows how).
- **Student data.** Names and writing go to your own Google Sheet and nowhere else. Check your district's rules before collecting student work in a personal Google account.
- **The sync key** lives inside the zip, so a student who digs could find it. It only lets someone add rows to your Sheet, so treat it as a light lock. Make a new key in the Settings tab and update `config.js` if you need to.
- **Example content.** The example script and topics are made up for practice. Ready-topic sources were checked in December 2026, so click through them before class.

Feedback welcome: tell me what confused students and where they got stuck.
