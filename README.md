# First Beep

Two computers have spinning fans and a blank display. Would you inspect the same part on both?

[Open the workshop](https://praywallah.github.io/first-beep/?lang=en) · [Try blind diagnosis](https://praywallah.github.io/first-beep/?lang=en#diagnose) · [Watch the 64-second lesson](https://praywallah.github.io/first-beep/lesson.mp4) · [Read the learning and evaluation plan](SUBMISSION.md)

![An exploded view of the First Beep training PC](workshop.jpg)

## Run offline

Open **index.html** in a recent browser with WebGL 2. No server, personal account or network is needed for use. You can change English to Russian at the top right. Guided progress and completed repair cases use local browser storage when available. Moving or renaming the file may change the storage location.

## Try the two-PC challenge

Open **Repair → Blind diagnosis**. Two computers have spinning fans and a blank display. Read each startup trace, choose the first connection you would inspect after disconnecting power, then choose the evidence behind that decision. The report scores those two skills separately. Pick **Verify a diagnosis** to inspect a real example in the simulated workshop.

For a direct start, append `?lang=en#diagnose` or `?lang=en#configure` to the page URL.

## See the model

The first animation separates a built PC into its main assemblies. Play it again using the bottom left control. Drag to rotate and use the mouse wheel to zoom. You can also focus the canvas and use the arrow keys, Home and +/- keys. Select a numbered callout for an isolated model and assembly notes. The layers control opens the full index.

## Workshop

- Build takes you through 12 steps. Drag the part from its tray onto a hotspot or select a number directly. Match the CPU corner, fasten opposite cooler corners and choose the correct power plug. Finish by starting the simulated self-test.
- Repair has four work orders. Start the machine, watch the last indicator, disconnect power, inspect a connection and compare it with a known-good reference. Return from the reference, fix the connection and restart. Incorrect checks leave the fault in place.
- Configure covers three processors, two boards, two coolers, three graphics cards, two memory capacities and two power supplies. Of 144 combinations, 40 satisfy the socket, cooler and power rules before applying a budget. Open Examples for three complete machines. The lab reserves 20% of nominal power. Suggested changes preserve the last pick when feasible. Save an itemized list or choose Build this PC. Your active parts appear in the model, guided build, practical test, repairs and boot report. A draft can be edited independently.
- Test removes placement hints, varies target numbers and chip orientation, and records which installation steps needed retries. Guided progress remains separate.

This fictional kit simplifies fasteners, cabling, electrical paths, time and diagnostics. The illuminated lines link logical checks with parts. Their positions do not trace physical PCB nets. The software simulates selected states and has no access to PC firmware or real hardware. Check the manuals of your specific components for actual installation. The case comes prewired. Prices, watts and cooling ratings are training values. The exercise models one GPU power connector. Additional required leads are treated as already connected. Never size a real power supply or decide which cables to attach using this exercise.

The guided mode marks an incorrect point with a cross and the suggested point with a check. After startup, review any steps you missed. All feedback is visual. The app runs silently. With WebGL 2 disabled, the app offers a simplified flat diagram. Rotation, camera moves and the exploded animation need 3D.

## Source and verification

With Node 24, run npm ci, npm run build, then npm test. The browser test requires playwright-core 1.66.1, installed separately with npm install --no-save playwright-core@1.66.1 and a Chrome or Chromium executable. Set CHROMIUM_BIN to its location, then run npm run browser and node tests/custom.cjs. Each browser test uses a temporary offline context with software WebGL. It writes local screenshots to test-output. Set FLAT=1 to run the same flow with WebGL 2 blocked. Use a graphical browser to assess native performance.

The logic suite enumerates all 144 kits across every $10 budget increment from $690 to $1,700. Browser checks cover guided assembly, a practical test, repair, the two-PC challenge, changing languages, purchasing constraints, save recovery and downloading the parts list. These tests establish software behavior. Learning outcomes require a separate learner study.

The model is constructed procedurally with Three.js from the source files in src. The code creates the geometry, printed legends and shaders. No game assets are bundled. The original interface was developed with Codex, with ImageGen used for concept exploration. Manrope and Barlow Condensed are distributed under their respective OFL licenses in assets. Three.js is distributed under MIT. The bundled HTML includes the font and library notices.

Hardware diagnostic reference — [ASUS motherboard indicators](https://www.asus.com/support/faq/1042678/). Hardware differences can change the order, behavior or meaning of diagnostics.
