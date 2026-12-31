# Happy little eggs

A cozy, painted breeding explorer for Palworld 1.1.

Three easels, one list. Tap an easel to make it glow, and the list below shows the options for
it: partners and what they'd hatch for a parent easel, or every pair that works for the egg
easel. Choosing for one parent never changes the other,
and the swap button on the plus sign trades their places.

- One plain HTML file. No build, no dependencies.
- Installs to a home screen and works offline.
- Pal icons load from the Palworld Wiki on top of the paintings, and are saved on your
  device after the first look. No game art is stored in this repo.
- Hearts and pictures live on your device. Use **Save a backup** to move them.

## Changing things

Everything is in `index.html`. The data is at the top of the script:

- `PALS`: name, Paldeck number, breeding rank (lower is rarer), elements
- `SPECIAL`: fixed pairs that override the ranks
- `ONLY`: Pals no mixed pair can make

To work out a child, average the two ranks and take the closest eligible Pal. An
exact tie goes to the higher rank. Pushing to `main` deploys to GitHub Pages.

## Credits

Ranks from [PalSphere](https://palsphere.app/breeding/combi-rank), special pairs from
[PinDrop](https://pindrop.gg/palworld/breeding), elements from the
[Palworld Wiki](https://palworld.wiki.gg/wiki/Palpedia). Pal icons
belong to Pocketpair. Fan-made, not affiliated with
Pocketpair.
