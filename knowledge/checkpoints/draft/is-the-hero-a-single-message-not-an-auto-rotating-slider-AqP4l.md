# Is the hero a single message, not an auto-rotating slider?

Airtable id: `recdhqkebQtRAqP4l`  
Scanner status: Draft  
Free scan: no

## Accuracy (lab)

- 43/47 right (91%), 1 false fails, 17 unstable, 14 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Scanner question**

Is the hero a single message, not an auto-rotating slider?

**Pass when**

The hero is a single static image or video with one message. A slider also passes if it does not move on its own. Judge movement from the measured fact heroMotion when present: changedByItself false is a pass, even with arrows, dots or a pause button. A playing video is not a slider.

**Fail when**

The hero is a slider that advances on its own: heroMotion.changedByItself is true. Without the heroMotion fact, a pause button, arrows or dots alone do not prove it rotates: answer unknown rather than guess.

**Not relevant when**

Never.

**Seen in**

First screen

**Device**

Both

**Page area**

Hero

**Check method**

AI + measured

**Niches**

All

**Short fix**

Replace the slider with one hero that carries your main message. If you must keep it, turn off autoplay.

**Sources**

CXL on sliders: https://cxl.com/blog/dont-use-automatic-image-sliders-or-carousels/
Baymard carousel requirements: https://baymard.com/blog/homepage-carousel
NN/g on carousels: https://www.nngroup.com/articles/designing-effective-carousels/
