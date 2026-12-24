// Builder directory: every verified relationship and every city with editorial.
// To add a city: one file in relationships/, one in cities/, then list both here.
// The city only goes live when it passes the gate in src/lib/builder-directory.ts.
import type { BuilderCommunity, DirectoryCity } from './types';
import { LEANDER_RELATIONSHIPS } from './relationships/leander';
import { CEDAR_PARK_RELATIONSHIPS } from './relationships/cedar-park';
import { GEORGETOWN_RELATIONSHIPS } from './relationships/georgetown';
import { LEANDER } from './cities/leander';
import { CEDAR_PARK } from './cities/cedar-park';
import { GEORGETOWN } from './cities/georgetown';

export const RELATIONSHIPS: BuilderCommunity[] = [...LEANDER_RELATIONSHIPS, ...CEDAR_PARK_RELATIONSHIPS, ...GEORGETOWN_RELATIONSHIPS];

export const DIRECTORY_CITIES: DirectoryCity[] = [LEANDER, CEDAR_PARK, GEORGETOWN];
