// Right forearm + hand structures used by the explainer, keyed by FMA English name.
// group: bone | focus (APL/EPB) | muscle | other
const fingers = ['index finger', 'middle finger', 'ring finger', 'little finger'];
export const STRUCTURES = [
  ...['radius', 'ulna', 'scaphoid', 'lunate', 'triquetral', 'pisiform', 'trapezium', 'trapezoid', 'capitate', 'hamate']
    .map(b => ({ name: `right ${b}`, group: 'bone' })),
  ...['first', 'second', 'third', 'fourth', 'fifth'].map(n => ({ name: `right ${n} metacarpal bone`, group: 'bone' })),
  { name: 'proximal phalanx of right thumb', group: 'bone' },
  { name: 'distal phalanx of right thumb', group: 'bone' },
  ...fingers.flatMap(f => ['proximal', 'middle', 'distal'].map(p => ({ name: `${p} phalanx of right ${f}`, group: 'bone' }))),

  { name: 'right abductor pollicis longus', group: 'focus', key: 'apl' },
  { name: 'right extensor pollicis brevis', group: 'focus', key: 'epb' },

  ...['extensor pollicis longus', 'extensor carpi radialis longus', 'extensor carpi radialis brevis', 'extensor digitorum',
    'extensor digiti minimi', 'extensor carpi ulnaris', 'extensor indicis', 'brachioradialis', 'supinator',
    'flexor carpi radialis', 'flexor digitorum superficialis', 'flexor digitorum profundus', 'flexor pollicis longus',
    'pronator quadratus', 'palmaris longus', 'abductor pollicis brevis', 'flexor pollicis brevis', 'opponens pollicis']
    .map(m => ({ name: `right ${m}`, group: 'muscle' })),
  ...['humeral head of right pronator teres', 'ulnar head of right pronator teres', 'humeral head of right flexor carpi ulnaris',
    'ulnar head of right flexor carpi ulnaris', 'oblique head of right adductor pollicis', 'transverse head of right adductor pollicis',
    'abductor digiti minimi of right hand', 'flexor digiti minimi brevis of right hand', 'opponens digiti minimi of right hand',
    'set of dorsal interossei of right hand', 'set of palmar interossei of right hand', 'set of lumbricals of right hand']
    .map(m => ({ name: m, group: 'muscle' })),
  { name: 'interosseous membrane of right forearm', group: 'other' },
];
