import { Song, SongRevision, SongShare, UserProfile } from '../types';

export const STUDIO_AVATARS = {
  aisyah:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBxHHi3FZPKLDnlcBg6B3UGi9CkRBUphphpnrvlm54UNJhtnUPLiohsXKb5V1y2dt4Df0qIZjIHuGz2TEbCz6UMgxjILyYVf6wO6RMvYKAM1kjJjUjDQbCpmAuboyW-347zYFB0w9GgYxZNUgjAf41sttqOu-phZ72lya7N8IMD6aH3-B41PeXbEmTsnZDWIFV67uRBoHf4yMWNVgH2socvVJNyceGIynabkEQfYqGa',
  aisyahCloseup:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDEifazwdcryP9hAxIkVsgHDzeovpZdrYuIEzwmzeGC67XnIx3W84-RP2RT91lbnHU4V2yeJsAQ17IPCV7vXGH8NzxA0fGvDNUCJYBgRikKqWtraqsoXrA7p9ktGhR9887N1qgr2GEq_YimxJ2ZHH2QGCUXz93_DgFmHKDacoaezjcxKd64Wajin3DsiY2aJ0G5zBGnkBLpnAfDwBnsm645DxqF62gCtafO3LKXzn3A',
  producer:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBsbPaJ7ww4ZQDdg8wdn1y5uuQOeXTQTeBdnumedQok0BXbNvwbMb-90R6lHX4DTvYRyIQfkL5ikVQAiPe-rZMIZ8V5FW3ggeSQIOsjysdd28ZlowfCpjsjIoI0Lm6E0Tu18It-Iay5yO2mMj09HlbwhY0x04SggNyDzXFL8xCoPpGZSdBMokwcdfUBP1xSm01gTnImgzrWO8q77dhFGH0mXPRjgcS_gnAky2nNoGJ9',
  vocalist:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBFaaXgap54owBsLnzws5AiSRLpuZnx0BbOJZwZwHajiDJxQlGiqPCI35rvWZt4DBfcDsRFvvxG4qpaJ1vLCgFyzqlJUkQexBX7az-bWYN2j1n3VuKe6UVuZkScq7PPbHfuLfZSDkJjf6Goz7I4L4WyNe6RCiuAQ402Q24_GxWkk29raB9qduBwT3_-vMSpCHBjt8XDa90vnwF2v4Oavef_T1UCpURPXJRDiZGfraKD',
};

const T = {
  oct02: new Date('2026-10-02T23:10:00').getTime(),
  nov18: new Date('2026-11-18T20:42:00').getTime(),
  nov24: new Date('2026-11-24T11:05:00').getTime(),
  nov28: new Date('2026-11-28T16:30:00').getTime(),
  nov29: new Date('2026-11-29T20:45:00').getTime(),
  nov29Pm: new Date('2026-11-29T16:30:00').getTime(),
  dec01: new Date('2026-12-01T21:14:00').getTime(),
  dec02: new Date('2026-12-02T19:20:00').getTime(),
  dec03: new Date('2026-12-03T14:15:00').getTime(),
  dec04: new Date('2026-12-04T22:05:00').getTime(),
};

export function createDemoUsers(): UserProfile[] {
  return [
    {
      uid: 'demo_aisyah',
      displayName: 'Aisyah Rahman',
      email: 'aisyah@lirikku.my',
      photoURL: STUDIO_AVATARS.aisyah,
      role: 'Admin',
      status: 'Active',
      pdpaAccepted: true,
      location: 'Kuala Lumpur',
      isDemo: true,
      createdAt: T.oct02,
      updatedAt: T.dec01,
    },
    {
      uid: 'demo_daniel',
      displayName: 'Daniel Lim',
      email: 'daniel.lim@lirikku.studio',
      photoURL: STUDIO_AVATARS.producer,
      role: 'Songwriter',
      status: 'Active',
      pdpaAccepted: true,
      location: 'Penang',
      isDemo: true,
      createdAt: T.oct02,
      updatedAt: T.dec01,
    },
    {
      uid: 'demo_priya',
      displayName: 'Priya Nair',
      email: 'priya.nair@lirikku.studio',
      photoURL: STUDIO_AVATARS.vocalist,
      role: 'Songwriter',
      status: 'Active',
      pdpaAccepted: true,
      location: 'Petaling Jaya',
      isDemo: true,
      createdAt: T.oct02,
      updatedAt: T.nov29,
    },
    {
      uid: 'demo_farid',
      displayName: 'Farid Ismail',
      email: 'farid.ismail@lirikku.studio',
      photoURL: '',
      role: 'Collaborator',
      status: 'Active',
      pdpaAccepted: true,
      location: 'Johor Bahru',
      isDemo: true,
      createdAt: T.nov18,
      updatedAt: T.nov28,
    },
    {
      uid: 'demo_meiling',
      displayName: 'Mei Ling Tan',
      email: 'meiling.tan@lirikku.studio',
      photoURL: '',
      role: 'Viewer',
      status: 'Active',
      pdpaAccepted: true,
      location: 'Subang Jaya',
      isDemo: true,
      createdAt: T.nov18,
      updatedAt: T.nov24,
    },
  ];
}

export function createDemoDataset(activeUid: string, activeName: string): {
  users: UserProfile[];
  songs: Song[];
  shares: SongShare[];
  revisions: Record<string, SongRevision[]>;
} {
  const users = createDemoUsers();
  const isCustomUser = !users.some((u) => u.uid === activeUid);
  const myUid = activeUid;
  const myName = activeName || 'Aisyah Rahman';

  // Ensure the currently signed-in user owns songs AND has shared songs so every screen looks rich and accurate
  const songs: Song[] = [
    {
      id: 'demo_song_hujan_di_kota',
      title: 'Hujan di Kota',
      genre: 'Ballad',
      keyRoot: 'D',
      keyMode: 'minor',
      bpm: 72,
      timeSignature: '4/4',
      language: 'Bahasa Malaysia',
      status: 'Completed',
      description:
        'A reflective piano ballad written during a late-night thunderstorm overlooking Bukit Bintang.',
      tags: ['piano', 'melancholic', 'kl-rain'],
      sections: [
        {
          id: 'sec_h1',
          type: 'Verse',
          label: 'Verse 1',
          lyrics:
            'Lampu jalan menari di kaca jendela\nTitis hujan membawa rindu yang lama\nLangkah perlahan menyusuri kota sunyi\nMasih terasa hangat genggaman di jari',
          notes: 'Soft felt piano, intimate close-mic vocal',
          collapsed: false,
        },
        {
          id: 'sec_h2',
          type: 'Pre-Chorus',
          label: 'Pre-Chorus',
          lyrics:
            'Biar awan gelap berarak pergi\nNamamu tetap mekar di dalam hati',
          notes: 'Cellos swell gently into bar 4',
          collapsed: false,
        },
        {
          id: 'sec_h3',
          type: 'Chorus',
          label: 'Chorus',
          lyrics:
            'Hujan di kota membasuh semua luka\nMenyimpan janji di balik suara gema\nWalau waktu terus berlari tanpa henti\nCinta ini kekal tenang di sini',
          notes: 'Lift dynamic on line 1, subtle vocal harmony',
          collapsed: false,
        },
        {
          id: 'sec_h4',
          type: 'Outro',
          label: 'Outro',
          lyrics:
            'Titis terakhir jatuh perlahan\nKota kembali tenang dalam diam',
          notes: 'Fade out on D minor 9 chord',
          collapsed: false,
        },
      ],
      ownerId: myUid,
      ownerName: myName,
      sharedWithUids: ['demo_priya', 'demo_meiling'],
      editorUids: [],
      isDemo: true,
      createdAt: T.oct02 - 86400000 * 5,
      updatedAt: T.oct02,
    },
    {
      id: 'demo_song_neon_highway',
      title: 'Neon Highway',
      genre: 'Pop',
      keyRoot: 'A',
      keyMode: 'major',
      bpm: 118,
      timeSignature: '4/4',
      language: 'English',
      status: 'In Progress',
      description:
        'An upbeat synth-pop anthem inspired by late-night drives across Kuala Lumpur. Built around a driving 118 BPM groove in A major with layered vocal harmonies in the chorus.',
      tags: ['night', 'road', 'synth-pop'],
      sections: [
        {
          id: 'sec_n1',
          type: 'Verse',
          label: 'Verse 1',
          lyrics:
            'Windows down on the midnight road\nCity lights are a river of gold\nRadio hums an old refrain\nWashing away the heavy rain',
          notes: 'Double-track vocal here',
          collapsed: false,
        },
        {
          id: 'sec_n2',
          type: 'Pre-Chorus',
          label: 'Pre-Chorus',
          lyrics:
            'Heartbeat syncing with the yellow lines\nLeaving every shadow far behind',
          notes: 'Build snare roll on bar 4',
          collapsed: true,
        },
        {
          id: 'sec_n3',
          type: 'Chorus',
          label: 'Chorus',
          lyrics:
            'Neon highway, take me far\nChasing every fading star\nNo rearview mirror, no turning back\nRunning wild on a glowing track',
          notes: 'Wide stereo synth pad + harmony',
          collapsed: false,
        },
        {
          id: 'sec_n4',
          type: 'Bridge',
          label: 'Bridge',
          lyrics:
            'Out on the neon highway, burning through the night\nHearts beating steady at a hundred and eighteen',
          notes: 'Drop kick drum for 4 bars, filter sweep up',
          collapsed: false,
        },
      ],
      ownerId: 'demo_daniel',
      ownerName: 'Daniel Lim',
      sharedWithUids: [myUid, 'demo_priya', 'demo_farid'],
      editorUids: [myUid, 'demo_farid'],
      isDemo: true,
      createdAt: T.nov29,
      updatedAt: T.dec01,
    },
    {
      id: 'demo_song_kopi_o_kosong',
      title: 'Kopi O Kosong',
      genre: 'Indie Folk',
      keyRoot: 'G',
      keyMode: 'major',
      bpm: 96,
      timeSignature: '4/4',
      language: 'Mixed',
      status: 'Draft',
      description:
        'A warm acoustic sketch about slow Sunday mornings at a neighbourhood kopitiam.',
      tags: ['acoustic', 'late-night', 'kopitiam'],
      sections: [
        {
          id: 'sec_k1',
          type: 'Verse',
          label: 'Verse 1',
          lyrics:
            'Steam rising slow from a porcelain cup\nOld ceiling fan barely waking us up\nKopi O kosong, bitter and true\nQuiet conversation between me and you',
          notes: 'Fingerpicked nylon guitar, capo 2',
          collapsed: false,
        },
        {
          id: 'sec_k2',
          type: 'Chorus',
          label: 'Chorus',
          lyrics:
            'No sugar needed when the morning feels right\nGold on the table in the early sunlight',
          notes: 'Add light shaker on second chorus',
          collapsed: false,
        },
      ],
      ownerId: myUid,
      ownerName: myName,
      sharedWithUids: [],
      editorUids: [],
      isDemo: true,
      createdAt: T.nov24,
      updatedAt: T.nov28,
    },
    {
      id: 'demo_song_malam_ini',
      title: 'Malam Ini',
      genre: 'R&B',
      keyRoot: 'F#',
      keyMode: 'minor',
      bpm: 84,
      timeSignature: '4/4',
      language: 'Bahasa Malaysia',
      status: 'In Progress',
      description:
        'Velvet neo-soul groove with Fender Rhodes chords and bilingual ad-libs.',
      tags: ['neo-soul', 'rhodes', 'late-night'],
      sections: [
        {
          id: 'sec_m1',
          type: 'Verse',
          label: 'Verse 1',
          lyrics:
            'Langit malam membuka tirai bintang\nAngin lembut berbisik di ruang tenang\nJangan tergesa mengejar esok hari\nNikmati saja irama malam ini',
          notes: 'Laid-back pocket, behind the beat',
          collapsed: false,
        },
        {
          id: 'sec_m2',
          type: 'Chorus',
          label: 'Chorus',
          lyrics:
            'Malam ini milik kita berdua\nTiada ragu, tiada suara dunia\nBiarkan melodi membawa kita jauh\nDi bawah cahaya bulan yang teduh',
          notes: 'Stack falsetto thirds on final line',
          collapsed: false,
        },
      ],
      ownerId: 'demo_daniel',
      ownerName: 'Daniel Lim',
      sharedWithUids: [myUid, 'demo_meiling'],
      editorUids: [],
      isDemo: true,
      createdAt: T.nov18 - 86400000 * 3,
      updatedAt: T.nov18,
    },
    {
      id: 'demo_song_senja_di_kl',
      title: 'Senja di KL',
      genre: 'Indie R&B',
      keyRoot: 'F#',
      keyMode: 'minor',
      bpm: 88,
      timeSignature: '4/4',
      language: 'Mixed',
      status: 'In Progress',
      description:
        'Golden hour skyline mood piece blending Bahasa Malaysia verses with an English hook.',
      tags: ['golden-hour', 'indie-rnb', 'skyline'],
      sections: [
        {
          id: 'sec_s1',
          type: 'Verse',
          label: 'Verse 1',
          lyrics:
            'Warna jingga menyapu menara tinggi\nJalan Ampang sibuk menari sendiri\nKau tersenyum di balik cermin kereta\nSenja di KL terasa begitu sempurna',
          notes: 'Warm electric guitar tremolo',
          collapsed: false,
        },
        {
          id: 'sec_s2',
          type: 'Chorus',
          label: 'Chorus',
          lyrics:
            'Hold on to the amber sky\nWatch the evening drift on by\nSenja di KL, don’t fade too fast\nLet this quiet moment last',
          notes: 'Sub bass enters cleanly on beat 1',
          collapsed: false,
        },
        {
          id: 'sec_s3',
          type: 'Outro',
          label: 'Outro',
          lyrics: 'Amber fades to indigo, city lights begin to glow',
          notes: 'Vinyl crackle + Rhodes fade',
          collapsed: false,
        },
      ],
      ownerId: 'demo_daniel',
      ownerName: 'Daniel Lim',
      sharedWithUids: [myUid, 'demo_farid'],
      editorUids: [myUid],
      isDemo: true,
      createdAt: T.nov24,
      updatedAt: T.nov29Pm,
    },
    {
      id: 'demo_song_trampoline',
      title: 'Trampoline',
      genre: 'Pop',
      keyRoot: 'A',
      keyMode: 'major',
      bpm: 118,
      timeSignature: '4/4',
      language: 'English',
      status: 'In Progress',
      description:
        'Bouncy dream-pop hook exploring weightlessness and late-night optimism.',
      tags: ['dream-pop', 'upbeat', 'hook'],
      sections: [
        {
          id: 'sec_t1',
          type: 'Verse',
          label: 'Verse 1',
          lyrics:
            'Streetlights blur into ribbons of gold\nDashboard humming a story untold\nRain on the windshield, static on the air\nChasing a skyline that’s almost there',
          notes: 'Bright plucked synth intro',
          collapsed: false,
        },
        {
          id: 'sec_t2',
          type: 'Pre-Chorus',
          label: 'Pre-Chorus',
          lyrics:
            'Turn up the dial, let the bassline breathe\nEvery mile is a weight we leave',
          notes: 'Filter sweep into chorus',
          collapsed: false,
        },
        {
          id: 'sec_t3',
          type: 'Chorus',
          label: 'Chorus',
          lyrics:
            'Out on the neon highway, burning through the night\nNo looking back in the rearview light\nHearts beating steady at a hundred and eighteen\nLiving inside of a midnight dream',
          notes: 'Full chorus vocal stack + clap groove',
          collapsed: false,
        },
        {
          id: 'sec_t4',
          type: 'Outro',
          label: 'Outro',
          lyrics: 'Weightless in the amber glow, nowhere else we need to go',
          notes: 'Echo delay tail',
          collapsed: false,
        },
      ],
      ownerId: myUid,
      ownerName: myName,
      sharedWithUids: ['demo_daniel'],
      editorUids: ['demo_daniel'],
      isDemo: true,
      createdAt: T.nov28,
      updatedAt: T.dec02,
    },
    {
      id: 'demo_song_langit_biru',
      title: 'Langit Biru',
      genre: 'Ballad',
      keyRoot: 'C',
      keyMode: 'major',
      bpm: 76,
      timeSignature: '4/4',
      language: 'Bahasa Malaysia',
      status: 'Completed',
      description:
        'Hopeful orchestral ballad celebrating new beginnings after a storm.',
      tags: ['ballad', 'uplifting', 'strings'],
      sections: [
        {
          id: 'sec_l1',
          type: 'Verse',
          label: 'Verse 1',
          lyrics:
            'Pagi membuka jendela cahaya\nEmbun berkilau di hujung dedaun\nSegala resah semalam telah reda\nLangit biru menyambut langkah baru',
          notes: 'Acoustic piano + soft pad',
          collapsed: false,
        },
        {
          id: 'sec_l2',
          type: 'Chorus',
          label: 'Chorus',
          lyrics:
            'Di bawah langit biru kita melangkah\nMembawa harapan yang tak pernah pudar\nSetiap detik adalah permulaan indah\nMenuju impian yang kian bersinar',
          notes: 'String quartet enters on bar 1',
          collapsed: false,
        },
      ],
      ownerId: 'demo_priya',
      ownerName: 'Priya Nair',
      sharedWithUids: [myUid],
      editorUids: [],
      isDemo: true,
      createdAt: T.oct02,
      updatedAt: T.nov24,
    },
    {
      id: 'demo_song_lampu_jalan',
      title: 'Lampu Jalan',
      genre: 'Pop',
      keyRoot: 'E',
      keyMode: 'minor',
      bpm: 108,
      timeSignature: '4/4',
      language: 'Bahasa Malaysia',
      status: 'Completed',
      description:
        'Crisp indie-pop single with shimmering guitars and nostalgic Penang night imagery.',
      tags: ['indie-pop', 'guitar', 'penang'],
      sections: [
        {
          id: 'sec_lj1',
          type: 'Verse',
          label: 'Verse 1',
          lyrics:
            'Lampu jalan menyala satu persatu\nDi lorong lama yang penuh cerita\nAngin laut membawa bayangan lalu\nSenyumanmu masih jelas di mata',
          notes: 'Chorus-effect telecaster riff',
          collapsed: false,
        },
        {
          id: 'sec_lj2',
          type: 'Chorus',
          label: 'Chorus',
          lyrics:
            'Lampu jalan menemani langkah pulang\nMenyimpan rahsia malam yang tenang',
          notes: 'Driving eighth-note bassline',
          collapsed: false,
        },
      ],
      ownerId: myUid,
      ownerName: myName,
      sharedWithUids: ['demo_farid'],
      editorUids: ['demo_farid'],
      isDemo: true,
      createdAt: T.oct02,
      updatedAt: T.dec03,
    },
    {
      id: 'demo_song_pagi_di_melaka',
      title: 'Pagi di Melaka',
      genre: 'Indie Folk',
      keyRoot: 'D',
      keyMode: 'major',
      bpm: 92,
      timeSignature: '3/4',
      language: 'Bahasa Malaysia',
      status: 'Draft',
      description: 'Gentle waltz-time acoustic sketch inspired by Jonker Walk at dawn.',
      tags: ['waltz', 'folk', 'acoustic'],
      sections: [
        {
          id: 'sec_pm1',
          type: 'Verse',
          label: 'Verse 1',
          lyrics:
            'Sungai tenang memantul sinar pagi\nPerahu kayu berlabuh di tepi\nAroma roti bakar menyapa hari\nMelaka terjaga dalam harmoni',
          notes: '3/4 strumming pattern, warm upright bass',
          collapsed: false,
        },
        {
          id: 'sec_pm2',
          type: 'Chorus',
          label: 'Chorus',
          lyrics:
            'Pagi di Melaka, masa berhenti seketika\nMenulis lagu di antara sejarah dan cinta',
          notes: 'Draft hook melody',
          collapsed: false,
        },
      ],
      ownerId: myUid,
      ownerName: myName,
      sharedWithUids: [],
      editorUids: [],
      isDemo: true,
      createdAt: T.nov29,
      updatedAt: T.dec04,
    },
    {
      id: 'demo_song_bayang_senja',
      title: 'Bayang Senja',
      genre: 'R&B',
      keyRoot: 'A#',
      keyMode: 'minor',
      bpm: 80,
      timeSignature: '4/4',
      language: 'Mixed',
      status: 'Draft',
      description: 'Minimalist nocturnal R&B draft with lush vocal chops.',
      tags: ['rnb', 'draft', 'vocal-chops'],
      sections: [
        {
          id: 'sec_bs1',
          type: 'Verse',
          label: 'Verse 1',
          lyrics:
            'Shadows lengthen across the studio floor\nHalf-written melodies knocking at the door',
          notes: 'Experiment with pitched vocal loop',
          collapsed: false,
        },
        {
          id: 'sec_bs2',
          type: 'Chorus',
          label: 'Chorus',
          lyrics: 'Bayang senja memanggil namamu perlahan',
          notes: 'Needs 2 more lines for chorus',
          collapsed: false,
        },
      ],
      ownerId: myUid,
      ownerName: myName,
      sharedWithUids: [],
      editorUids: [],
      isDemo: true,
      createdAt: T.dec01,
      updatedAt: T.dec04,
    },
  ];

  // 6 Active Shares matching Admin Demo Data KPI
  const shares: SongShare[] = [
    {
      id: 'demo_share_1',
      songId: 'demo_song_neon_highway',
      songTitle: 'Neon Highway',
      ownerId: 'demo_daniel',
      ownerName: 'Daniel Lim',
      targetUid: myUid,
      targetEmail: isCustomUser ? 'studio@lirikku.my' : 'aisyah@lirikku.my',
      targetName: myName,
      access: 'Editor',
      isDemo: true,
      createdAt: T.nov29,
      updatedAt: T.dec01,
    },
    {
      id: 'demo_share_2',
      songId: 'demo_song_senja_di_kl',
      songTitle: 'Senja di KL',
      ownerId: 'demo_daniel',
      ownerName: 'Daniel Lim',
      targetUid: myUid,
      targetEmail: isCustomUser ? 'studio@lirikku.my' : 'aisyah@lirikku.my',
      targetName: myName,
      access: 'Editor',
      isDemo: true,
      createdAt: T.nov24,
      updatedAt: T.nov29Pm,
    },
    {
      id: 'demo_share_3',
      songId: 'demo_song_langit_biru',
      songTitle: 'Langit Biru',
      ownerId: 'demo_priya',
      ownerName: 'Priya Nair',
      targetUid: myUid,
      targetEmail: isCustomUser ? 'studio@lirikku.my' : 'aisyah@lirikku.my',
      targetName: myName,
      access: 'Viewer',
      isDemo: true,
      createdAt: T.nov18,
      updatedAt: T.nov24,
    },
    {
      id: 'demo_share_4',
      songId: 'demo_song_malam_ini',
      songTitle: 'Malam Ini',
      ownerId: 'demo_daniel',
      ownerName: 'Daniel Lim',
      targetUid: myUid,
      targetEmail: isCustomUser ? 'studio@lirikku.my' : 'aisyah@lirikku.my',
      targetName: myName,
      access: 'Viewer',
      isDemo: true,
      createdAt: T.nov18,
      updatedAt: T.nov18,
    },
    {
      id: 'demo_share_5',
      songId: 'demo_song_hujan_di_kota',
      songTitle: 'Hujan di Kota',
      ownerId: myUid,
      ownerName: myName,
      targetUid: 'demo_meiling',
      targetEmail: 'meiling.tan@lirikku.studio',
      targetName: 'Mei Ling Tan',
      access: 'Viewer',
      isDemo: true,
      createdAt: T.oct02,
      updatedAt: T.oct02,
    },
    {
      id: 'demo_share_6',
      songId: 'demo_song_trampoline',
      songTitle: 'Trampoline',
      ownerId: myUid,
      ownerName: myName,
      targetUid: 'demo_daniel',
      targetEmail: 'daniel.lim@lirikku.studio',
      targetName: 'Daniel Lim',
      access: 'Editor',
      isDemo: true,
      createdAt: T.nov28,
      updatedAt: T.dec02,
    },
  ];

  const revisions: Record<string, SongRevision[]> = {
    demo_song_neon_highway: [
      {
        id: 'rev_nh_2',
        songId: 'demo_song_neon_highway',
        summary: 'Updated Chorus vocal phrasing and stereo synth note',
        authorId: 'demo_daniel',
        authorName: 'Daniel Lim',
        isDemo: true,
        createdAt: T.dec01,
      },
      {
        id: 'rev_nh_1',
        songId: 'demo_song_neon_highway',
        summary: 'Created song & set BPM to 118 in A major',
        authorId: 'demo_daniel',
        authorName: 'Daniel Lim',
        isDemo: true,
        createdAt: T.nov29,
      },
    ],
    demo_song_trampoline: [
      {
        id: 'rev_tr_2',
        songId: 'demo_song_trampoline',
        summary: 'Refined Pre-Chorus transition and added Outro section',
        authorId: myUid,
        authorName: myName,
        isDemo: true,
        createdAt: T.dec02,
      },
      {
        id: 'rev_tr_1',
        songId: 'demo_song_trampoline',
        summary: 'Created initial Verse 1 and Chorus draft',
        authorId: myUid,
        authorName: myName,
        isDemo: true,
        createdAt: T.nov28,
      },
    ],
    demo_song_hujan_di_kota: [
      {
        id: 'rev_hk_2',
        songId: 'demo_song_hujan_di_kota',
        summary: 'Marked song as Completed after final lyric review',
        authorId: myUid,
        authorName: myName,
        isDemo: true,
        createdAt: T.oct02,
      },
      {
        id: 'rev_hk_1',
        songId: 'demo_song_hujan_di_kota',
        summary: 'Added Pre-Chorus and Outro piano fade notes',
        authorId: myUid,
        authorName: myName,
        isDemo: true,
        createdAt: T.oct02 - 86400000 * 2,
      },
    ],
  };

  return { users, songs, shares, revisions };
}

export function getTempoLabel(bpm: number | null): string {
  if (!bpm) return 'Free';
  if (bpm < 60) return 'Largo';
  if (bpm < 76) return 'Adagio';
  if (bpm < 108) return 'Andante';
  if (bpm < 120) return 'Moderato';
  if (bpm < 156) return 'Allegro';
  return 'Presto';
}

export function formatStudioDate(timestamp: number): string {
  const date = new Date(timestamp);
  const day = date.getDate();
  const month = date.toLocaleString('en-GB', { month: 'short' });
  const year = date.getFullYear();
  const time = date
    .toLocaleString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
    .toLowerCase();
  return `${day} ${month} ${year}, ${time}`;
}

export function formatKeyDisplay(keyRoot: string, keyMode: string): string {
  if (!keyRoot) return 'Unset';
  return keyMode ? `${keyRoot} ${keyMode}` : keyRoot;
}

export function countSectionStats(lyrics: string): { lines: number; words: number } {
  const trimmed = lyrics.trim();
  if (!trimmed) return { lines: 0, words: 0 };
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0).length;
  const words = trimmed.split(/\s+/).filter(Boolean).length;
  return { lines, words };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'LK';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
