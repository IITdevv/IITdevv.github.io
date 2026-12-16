# Devarshi Patel: portfolio

Source of https://iitdevv.github.io

- `build.py` holds all the text and builds `index.html` and `work/*.html`. Edit the text there, then run `python3 build.py` (needs Pillow).
- `assets/js/scenes.js` draws the 3D scenes. The moving platform runs its LQR and Kalman-filter controller live. The spherical robot and the quadrotor replay data exported from the project simulations (`assets/data/`).
- `assets/js/bench.js` is the first page: the robot arm, the seven project models, the butterfly and the tuning screen.
- `assets/js/play.js` holds the small demos: skills map, material flow, rotor balancing and the car.
- `tools/hall.html` renders the factory background. `tools/clips.html` records the moving pictures on the project cards.
- Three.js is included in `assets/vendor/` under its MIT license.
