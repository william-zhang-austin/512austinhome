// Builder directory: every verified relationship and every city with editorial.
// To add a city: one file in relationships/, one in cities/, then list both here.
// The city only goes live when it passes the gate in src/lib/builder-directory.ts.
import type { BuilderCommunity, DirectoryCity } from './types';
import { LEANDER_RELATIONSHIPS } from './relationships/leander';
import { CEDAR_PARK_RELATIONSHIPS } from './relationships/cedar-park';
import { GEORGETOWN_RELATIONSHIPS } from './relationships/georgetown';
import { PFLUGERVILLE_RELATIONSHIPS } from './relationships/pflugerville';
import { ROUND_ROCK_RELATIONSHIPS } from './relationships/round-rock';
import { HUTTO_RELATIONSHIPS } from './relationships/hutto';
import { MANOR_RELATIONSHIPS } from './relationships/manor';
import { LIBERTY_HILL_RELATIONSHIPS } from './relationships/liberty-hill';
import { ELGIN_RELATIONSHIPS } from './relationships/elgin';
import { KYLE_RELATIONSHIPS } from './relationships/kyle';
import { DRIPPING_SPRINGS_RELATIONSHIPS } from './relationships/dripping-springs';
import { SAN_MARCOS_RELATIONSHIPS } from './relationships/san-marcos';
import { AUSTIN_RELATIONSHIPS } from './relationships/austin';
import { LEANDER } from './cities/leander';
import { CEDAR_PARK } from './cities/cedar-park';
import { GEORGETOWN } from './cities/georgetown';
import { PFLUGERVILLE } from './cities/pflugerville';
import { ROUND_ROCK } from './cities/round-rock';
import { HUTTO } from './cities/hutto';
import { MANOR } from './cities/manor';
import { LIBERTY_HILL } from './cities/liberty-hill';
import { ELGIN } from './cities/elgin';
import { KYLE } from './cities/kyle';
import { DRIPPING_SPRINGS } from './cities/dripping-springs';
import { SAN_MARCOS } from './cities/san-marcos';
import { AUSTIN } from './cities/austin';

export const RELATIONSHIPS: BuilderCommunity[] = [...LEANDER_RELATIONSHIPS, ...CEDAR_PARK_RELATIONSHIPS, ...GEORGETOWN_RELATIONSHIPS, ...PFLUGERVILLE_RELATIONSHIPS, ...ROUND_ROCK_RELATIONSHIPS, ...HUTTO_RELATIONSHIPS, ...MANOR_RELATIONSHIPS, ...LIBERTY_HILL_RELATIONSHIPS, ...ELGIN_RELATIONSHIPS, ...KYLE_RELATIONSHIPS, ...DRIPPING_SPRINGS_RELATIONSHIPS, ...SAN_MARCOS_RELATIONSHIPS, ...AUSTIN_RELATIONSHIPS];

export const DIRECTORY_CITIES: DirectoryCity[] = [LEANDER, CEDAR_PARK, GEORGETOWN, PFLUGERVILLE, ROUND_ROCK, HUTTO, MANOR, LIBERTY_HILL, ELGIN, KYLE, DRIPPING_SPRINGS, SAN_MARCOS, AUSTIN];
