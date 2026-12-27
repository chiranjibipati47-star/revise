# Revise

Turns your own PDFs into flashcards and brings them back with spaced repetition.

Everything happens on your device. PDFs, cards and progress are never uploaded, and none are in this repository. Each device keeps its own cards.

On an iPad or iPhone: open the page in Safari, tap Share, tap Add to Home Screen, then open Revise from the Home Screen.

On an Android phone: open `phone.html` and install the APK. The phone app has no internet permission.

`sw.js` keeps the app on the device so it works without internet. It is generated: a change to any file needs a new `sw.js`.

Uses PDF.js and Tesseract.js (Apache 2.0), ts-fsrs (MIT), and the Schibsted Grotesk and Literata fonts (SIL Open Font License).
