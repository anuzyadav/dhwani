# Dhwani ध्वनि

Seven singing bowls you can play in the browser. The sound shakes the sand, and the sand settles into the shape of the sound.

**[Play it](https://anuzyadav.github.io/dhwani/)**

[![A bronze bowl with sand settled into a pattern](preview.jpg)](https://anuzyadav.github.io/dhwani/)

- Strike a bowl with a click, a tap or the keys 1 to 7.
- Hold and circle the rim to make it sing.
- Press **Play for me** and just listen.

## How it works

Nothing here is recorded. Each note is built from four tones in the uneven steps of a struck bronze bowl (1, 2.71, 5.1 and 8.1 times the lowest one). Every tone is a pair, slightly out of tune, which gives the slow beating of a handmade bowl. The room is noise that fades over four seconds.

The patterns come from the maths of a round plate with a free rim: Bessel functions across the radius and cosines round the circle. 30,000 grains jump where the plate moves and rest where it is still. It is a simplified plate, not a measurement of a real bowl.

There are no libraries. The physics is in [`bowl.js`](bowl.js) and is tested against published Bessel tables.

```
npm start   # then open http://localhost:8000
npm test
```

## Credits

Font: Tiro Devanagari Hindi, SIL Open Font License 1.1.

Developed by [Anuz Yadav](https://www.instagram.com/anuzz_yadu/). MIT licence.
