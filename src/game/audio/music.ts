/**
 * Original chiptune compositions, described compactly and expanded by the sequencer.
 * Lead motifs are scale-degree offsets from each bar's chord root (null = rest, '-' = hold).
 */
export type Step = number | null | '-';
export interface TrackDef {
  bpm: number; root: number; scale: number[]; prog: number[];
  motifs: Step[][]; bass: 'pulse' | 'walk' | 'octave' | 'drone'; drums: string; arp?: boolean; leadVol?: number;
}
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], PHR = [0, 1, 3, 5, 7, 8, 10];
const _ = null, H = '-' as const;

export const TRACKS: Record<string, TrackDef> = {
  menu: { bpm: 132, root: 60, scale: MAJ, prog: [0, 5, 3, 4], bass: 'octave', drums: 'k...h...s...h.h.', arp: true,
    motifs: [[4, H, 2, H, 0, _, 2, 4, 7, H, H, _, 4, _, 2, _], [5, H, 4, 2, 4, H, 0, _, 2, H, 4, _, 1, H, H, _]] },
  office: { bpm: 150, root: 62, scale: MAJ, prog: [0, 3, 4, 0, 5, 3, 1, 4], bass: 'walk', drums: 'k.h.s.h.k.hks.h.',
    motifs: [[0, _, 2, _, 4, H, 2, _, 4, 5, 4, _, 2, _, 0, _], [7, H, 5, _, 4, _, 2, 4, H, H, _, 2, 1, _, 2, _], [4, 4, _, 4, _, 2, 4, _, 7, H, H, H, 0, _, _, _]] },
  code: { bpm: 140, root: 57, scale: DOR, prog: [0, 0, 6, 3, 0, 0, 4, 6], bass: 'pulse', drums: 'k..hk.s.k.hhk.s.', arp: true,
    motifs: [[0, 2, 4, 2, 0, _, 7, _, 6, 4, H, _, 2, _, 4, _], [9, H, 7, _, 6, H, 4, _, 2, 4, 2, 0, H, H, _, _]] },
  deadline: { bpm: 168, root: 55, scale: MIN, prog: [0, 5, 6, 4, 0, 5, 3, 4], bass: 'octave', drums: 'k.hsk.hsk.hsk.ss',
    motifs: [[0, _, 0, 2, 3, _, 2, 0, 4, H, 3, _, 2, _, _, _], [7, 6, 4, 3, 4, H, 2, _, 0, 2, 3, 4, 6, H, H, _]] },
  tushar: { bpm: 156, root: 59, scale: MIN, prog: [0, 0, 5, 4], bass: 'pulse', drums: 'k.skk.s.k.skk.ss', arp: true,
    motifs: [[0, 0, _, 3, _, 0, 4, _, 3, H, 2, _, 0, _, 6, _], [7, H, 6, _, 4, H, 3, 4, 2, H, _, _, 0, 1, 2, _]] },
  layoff: { bpm: 144, root: 52, scale: PHR, prog: [0, 1, 0, 6], bass: 'drone', drums: 'k..sk..sk.k.s.ss',
    motifs: [[0, _, 1, _, 0, _, 4, H, 3, H, 1, _, 0, H, _, _], [7, H, 6, H, 4, _, 3, 1, 0, H, H, _, 1, _, 0, _]] },
  hq: { bpm: 120, root: 50, scale: MIN, prog: [0, 3, 5, 4], bass: 'pulse', drums: 'k...h.k.s...h.h.', arp: true,
    motifs: [[0, _, _, 4, _, _, 7, _, 6, H, H, _, 4, _, _, _], [3, _, _, 4, _, _, 2, _, 0, H, H, H, _, _, _, _]] },
  aiboss: { bpm: 176, root: 54, scale: PHR, prog: [0, 0, 1, 6, 0, 0, 5, 4], bass: 'octave', drums: 'kshskshskshskkss', arp: true,
    motifs: [[0, 1, 0, _, 4, 3, 1, _, 7, H, 6, 4, 3, H, 1, _], [7, 8, 7, 6, 4, H, 3, H, 1, 3, 4, 6, 7, H, H, _]] },
  victory: { bpm: 140, root: 60, scale: MAJ, prog: [0, 3, 4, 0], bass: 'walk', drums: 'k.h.s.h.k.h.s.hh',
    motifs: [[0, 2, 4, 7, H, _, 4, 7, 9, H, 7, _, 11, H, H, _], [7, _, 9, 7, 4, _, 2, 4, 7, H, H, H, H, _, _, _]] },
  gameover: { bpm: 84, root: 57, scale: MIN, prog: [0, 5, 3, 4], bass: 'drone', drums: 'k.......s.......',
    motifs: [[4, H, 3, H, 2, H, 0, H, H, H, _, _, _, _, _, _], [2, H, 0, H, -1, H, H, H, -3, H, H, H, _, _, _, _]] },
};
