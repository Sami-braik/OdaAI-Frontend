import { type Draft, emptyDraft, uid } from './state';

/** Draws a simple placeholder "room photo" so the demo can run without real pictures. */
async function samplePhoto(seed: number): Promise<File> {
  const c = document.createElement('canvas');
  c.width = 480;
  c.height = 360;
  const g = c.getContext('2d')!;
  g.fillStyle = '#efe7dc';
  g.fillRect(0, 0, 480, 360);
  g.fillStyle = '#b48a5e';
  g.fillRect(0, 250, 480, 110);
  g.fillStyle = '#d8e6f3';
  g.fillRect(seed ? 300 : 40, 60, 120, 110);
  g.fillStyle = '#c9b8a3';
  g.fillRect(seed ? 60 : 200, 180, 220, 80);
  g.fillStyle = '#a99680';
  g.fillRect(seed ? 70 : 210, 160, 200, 30);
  g.fillStyle = '#333';
  g.font = 'bold 20px sans-serif';
  g.fillText(seed ? 'Sample room – view 2' : 'Sample room – view 1', 16, 30);
  const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/jpeg', 0.85));
  return new File([blob], `sample-${seed}.jpg`, { type: 'image/jpeg' });
}

export async function makeSampleDraft(): Promise<Draft> {
  const files = await Promise.all([samplePhoto(0), samplePhoto(1)]);
  const d = emptyDraft();
  return {
    ...d,
    photos: files.map((file) => ({ id: uid(), file, url: URL.createObjectURL(file) })),
    room: {
      lengthCm: '450',
      widthCm: '380',
      heightCm: '',
      openings: [
        { id: uid(), kind: 'door', wall: 'bottom', offsetCm: 40, widthCm: 90 },
        { id: uid(), kind: 'window', wall: 'left', offsetCm: 110, widthCm: 140 },
      ],
      fixedElements: [],
    },
    furniture: [
      { id: uid(), type: 'sofa', label: 'كنبة', widthCm: 230, depthCm: 95, dimsUnknown: false, decision: 'move' },
      { id: uid(), type: 'coffee_table', label: 'طاولة وسط', widthCm: 120, depthCm: 65, dimsUnknown: false, decision: 'replace' },
      { id: uid(), type: 'tv_unit', label: 'وحدة تلفاز', widthCm: 180, depthCm: 45, dimsUnknown: false, decision: 'keep' },
      { id: uid(), type: 'armchair', label: 'كرسي منفرد', widthCm: null, depthCm: null, dimsUnknown: true, decision: 'move' },
      { id: uid(), type: 'cabinet', label: 'خزانة', widthCm: 100, depthCm: 45, dimsUnknown: false, decision: 'move' },
    ],
    goal: 'family_guests',
    usage: { hasKids: true, receivesGuests: true, keepWalkway: true, notes: 'غرفتي ضيقة وأريد مساحة أكبر للحركة' },
    preferences: { budgetMaxIls: '2000', noBudget: false, odaOnly: true, styles: ['modern'], colors: ['بيج'], avoid: '' },
  };
}
