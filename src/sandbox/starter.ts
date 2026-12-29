// The ready-made bridges (S15), on the S14 sites. The starter is also used independently by sites.ts.
import type { Design } from '../core/design';
import type { LevelSpec } from '../core/level';
import type { MaterialId } from '../core/materials';
import { SITES } from './sites';
import { STARTER } from './starter-bridge';

export { STARTER };

function ready(id: string, name: string, site: number, joints: string, pieces: string, piers?: string[]) {
  const design: Design = {
    schemaVersion: 1,
    joints: joints.split(' ').map(j => {
      const [id, x, y] = j.split(',');
      return { id, x: +x, y: +y };
    }),
    members: pieces.split(' ').flatMap(group => {
      const [material, ends] = group.split(':');
      return ends.split(',').map(e => {
        const [a, b] = e.match(/[A-Z]\d+/g)!;
        return { a, b, material: material as MaterialId };
      });
    }).map((m, i) => ({ id: `M${i + 1}`, ...m })),
    ...(piers && { piers }),
  };
  return { id, name, packId: 'sandbox', vehicle: 'car' as const, level: SITES[site].level, design };
}

export const READY: readonly (Omit<typeof STARTER, 'level'> & { level: LevelSpec })[] = [
  STARTER,
  ready('humps', 'The mantis', 1,
    'J1,2,0 J2,4,0 J3,6,0 J4,10,0 J5,12,0 J6,14,0 J7,1,0.5 J8,2.5,3 J9,4,2.5 J10,5.5,0.5 J11,7,1 J12,9,1 J13,10.5,0.5 J14,12,2.5 J15,13.5,3 J16,15,0.5',
    'road:A1J1,J1J2,J2J3,J3P1,P1J4,J4J5,J5J6,J6A2 wood:A1J7,J10J3,J11J3,J16A2,J12J4,J13J4 steel:J8J9,J9J10,J7J1,J8J1,J9J2,J7J2,J11J2,J13J14,J14J15,J14J5,J15J6,J16J6,J12J5,J16J5 masonry:J10J11,J11P1,P1J12,J12J13 cable:J8J2,J15J5', ['P1']),
  ready('low', 'Low rider', 2,
    'J1,2,0 J2,4,0 J3,6,0 J4,2,-1.5 J5,4,-1 J6,6,-1.5',
    'road:A1J1,J1J2,J2J3,J3A2 steel:A1J4,J1J5,A2J6,J3J5,J2J5 masonry:J1J4,J3J6 cable:J4J5,J6J5'),
  ready('legs', 'The cricket', 3,
    'J1,2,0 J2,4,0 J3,6,0 J4,8,0 J5,10,0 J6,12,0 J7,14,0 J8,16,0 J9,18,0 J10,20,0 J11,22,0 J12,3,-2.5 J13,8,1 J14,10,1 J15,12,3 J16,21,-2.5 J17,16,1 J18,14,1',
    'road:A1J1,J1J2,J2J3,J3J4,J4J5,J5J6,J6J7,J7J8,J8J9,J9J10,J10J11,J11A2 steel:A3J12,J12J3,J12J1,J12J2,J3J13,J4J14,J14J15,A4J16,J16J9,J16J11,J16J10,J9J17,J8J18,J18J15 cable:A1J12,J13J5,J5J15,J14J6,A2J16,J17J7,J7J15,J18J6 wood:J13J14,J4J13,J5J14,J17J18,J8J17,J7J18'),
  ready('towers', 'Two towers', 4,
    'J1,2,0 J2,4,0 J3,6,0 J4,8,0 J5,10,0 J6,12,0 J7,14,0 J8,16,0 J9,18,0 J10,20,0 J11,22,0 J12,8,1 J13,8,3 J14,16,1 J15,16,3',
    'road:A1J1,J1J2,J2J3,J3J4,J4J5,J5J6,J6J7,J7J8,J8J9,J9J10,J10J11,J11A2 wood:P1J4,J4J12,J12J13,P2J8,J8J14,J14J15 cable:J12J3,J12J5,J13A1,J13J1,J13J6,J13J2,J14J9,J14J7,J15A2,J15J11,J15J6,J15J10,J13J15 steel:J5P1,J7P2', ['P1', 'P2']),
];
export const readyOf = (id?: string) => READY.find(b => b.id === id) ?? STARTER;
