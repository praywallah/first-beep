# First Beep — can you explain why it stopped?

A learner can follow a build video perfectly and still have no idea where to start when the fans spin but the screen stays dark. The stakes of practicing on borrowed hardware make that first failure particularly intimidating. First Beep gives a beginner a computer they can assemble, break down and diagnose repeatedly in a browser.

## Two black screens

Try Repair → Blind diagnosis. Two machines have the same symptom. A student who reflexively checks the graphics card might be right on one machine. On the other, the board might have stopped at memory training before it even reached the graphics check.

The student commits to a first inspection and chooses the evidence for it on both PCs before seeing feedback. The report separates a good guess from a well-supported choice. A follow-up repair lets the student disconnect power, examine a suspect component, switch to a working example at the same camera angle, correct the seating and repeat the power-on self-test. A failed stage narrows the search. The second test is how the learner checks the repair.

## From parts list to first boot

A learner can also start with a budget. Try a C12 in a Slate board with an Air 95 cooler. The CPU needs a different socket and exceeds the cooler's capacity. Raise the budget to $1,500 to see how keeping the chip changes the recommended replacements. Choose Build this PC and the selected kit travels through the twelve-step build, from mounting the board to testing the finished tower. Test mode changes target positions in the list and randomizes CPU orientation. Guided mode explains incorrect placements and revisits missed steps.

## Engineering

We used procedural Three.js geometry to keep components individually movable and to share the same parts between assembly, inspection and repair. Keeping hardware recognizable at both tower scale and socket scale required balancing fine details, draw calls, shadows and readable hotspots. Both languages and the complete model work from a standalone local HTML file. We used OpenAI Codex for development and ImageGen for exploring visual directions. No inference service runs in the product.

## Evaluation plan

Automated tests check model data, interactions and recovery from incorrect choices. Learning impact remains unmeasured. For a pilot, recruit beginners and give each person two unfamiliar black-screen scenarios before practice. Ask them to choose a first check and explain the evidence. Compare a guided walkthrough with an equal-time session that also includes side-by-side fault inspection. Counterbalance which scenario appears first. Then give both groups a new board diagram with moved connectors and a different indicator layout, and repeat after a week.

Score one point each for identifying the relevant subsystem, naming the evidence, sequencing disconnection before intervention, and verifying the fix. Record guesses, time and hint use separately. Report individual changes and uncertainty, including incorrect confident diagnoses. If gains disappear on the different board, add a second physical layout and test again. Do not equate an in-app score with practical competency.

## Limitations

The two boards share one mounting layout. The workshop covers four single-fault cases. The blind exercise samples two of three pre-display failures. Fitting actions and power connections are simplified, and the software does not simulate electrical behavior. Prices and loads are illustrative. Physical devices and a learner pilot are future validation steps.
