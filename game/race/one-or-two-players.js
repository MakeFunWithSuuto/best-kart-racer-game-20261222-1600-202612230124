/** The kart indexes driven by people, none in a show race. */
export const players = (race) => [race.you, race.mate].filter((i) => i >= 0);
