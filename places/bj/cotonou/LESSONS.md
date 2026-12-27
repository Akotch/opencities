# What we learned building Cotonou

- **Recent monuments stay plain.** Benin's exception for works in public places covers only current-events reporting, film and television, and protection lasts for the author's life plus 70 years ([Wikimedia Commons' summary](https://commons.wikimedia.org/wiki/Commons:Copyright_rules_by_territory/Benin), read December 27, 2026). So the Amazon Monument and the figure on the Étoile Rouge are plain standing figures with the right place, size and color, in the real paved square and round plaza, and the Palais des Congrès and the stadium are simple. The cathedral has more detail.
- **Almost no building has a height.** Of the 44,200 buildings drawn, one had a recorded height and 17 had floors, so nearly every height is an estimate, and the towers of Ganhi and the banks are too low. They are the next thing to fix, with published heights.
- **`towers: true` keeps the houses low.** The few buildings with floors are the tall ones.
- **The map lacks many houses.** Overture had about 100,000 more, and they fill the outer neighborhoods as joined blocks.
- **The ground is flat, and the world's heights show roofs.** `bare` and `flat` keep the streets sharp. The whole map has 9 m of relief.
- **One landmark can be five relations.** OpenStreetMap draws the Palais des Congrès as one outline, three halls and a front, so its model replaces all of them.
- **A stadium's outline can be its whole compound.** That made a bowl 350 m wide. The running track showed where the real one stands. `npm run new` draws that bowl again, so run the stadium's `npm run landmark` command after every rebuild. `site/scripts/art/cotonou.mjs` prints it.
- **The modern Ganhi Market isn't on the map yet.** The plots there are from 2016 photos. Once someone draws the new market on OpenStreetMap, it would make a good landmark.
- **The builder draws no runways.** The airfield is five models that meet, because one model reaches at most 500 m from its spot.
- **`access` adds the private roads** of the port, the airport and the hospitals: about 360 more pieces of street.
- **A tag can be wrong.** Erevan has eight floors on the map and one tall floor in photos.
- **After every `npm run new`,** run all the commands that `site/scripts/art/cotonou.mjs` prints.
