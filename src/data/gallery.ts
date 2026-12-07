export type GalleryPhoto = {
  src: string;
  caption: string;
};

export type GalleryChapter = {
  id: string;
  title: string;
  note: string;
  photos: GalleryPhoto[];
};

const image = (file: string) => `/gallery-2026/${file}`;

const photo = (file: string, caption: string): GalleryPhoto => ({
  src: image(file),
  caption,
});

/**
 * The 2026 conference gallery. Photographs are web-sized copies of the
 * official set, supplied after the conference and stored as static assets.
 * Captions are descriptive rather than name-based where identities were not
 * supplied.
 */
export const GALLERY_CHAPTERS: GalleryChapter[] = [
  {
    id: "arrivals",
    title: "Before the room filled",
    note: "The venue, the registration desk and the first arrivals on 19 November.",
    photos: [
      photo("MCA2026_01.jpg", "The venue backdrop and red carpet, ready before doors opened."),
      photo("MCA2026_02.jpg", "The registration booth and sponsor walls."),
      photo("MCA2026_03.jpg", "The foyer, where the MAIN EVENT sign met the first arrivals."),
      photo("MCA2026_04.jpg", "A guest in black at the conference backdrop."),
      photo("MCA2026_05.jpg", "A host takes a quiet moment beside the MCA’26 standee."),
      photo("MCA2026_06.jpg", "Volunteers at the registration tent."),
      photo("MCA2026_07.jpg", "Two guests settle into the front row."),
      photo("MCA2026_08.jpg", "An attendee with a Digital Health placard at the backdrop."),
      photo("MCA2026_52.jpg", "A guest in green ankara arrives to a warm welcome."),
    ],
  },
  {
    id: "stage",
    title: "Opening and keynotes",
    note: "The day opens, the room fills, and the case for care as infrastructure is made from the stage.",
    photos: [
      photo("MCA2026_09.jpg", "The MC opens the day, e-brochure QR on screen."),
      photo("MCA2026_10.jpg", "Attendees greet one another with smiles."),
      photo("MCA2026_16.jpg", "The MC in green, mid-gesture at the podium."),
      photo("MCA2026_17.jpg", "A host at the podium beneath the MCA’26 screen."),
      photo("MCA2026_18.jpg", "A keynote speaker greets the audience."),
      photo("MCA2026_19.jpg", "The keynote address, delivered in purple ankara."),
      photo("MCA2026_20.jpg", "The front row, with the full hall behind."),
      photo("MCA2026_21.jpg", "The guest of honour makes his way to the stage."),
      photo("MCA2026_22.jpg", "The special guest of honour addresses the room."),
      photo("MCA2026_23.jpg", "Two speakers in conversation."),
      photo("MCA2026_24.jpg", "The full speaker line-up on stage."),
      photo("MCA2026_25.jpg", "A keynote speaker is escorted in."),
      photo("MCA2026_26.jpg", "A packed hall, with front-row guests taking notes."),
      photo("MCA2026_39.jpg", "A speaker at the podium, looking out across the room."),
      photo("MCA2026_55.jpg", "A keynote in wide view: the stage, the screens and the audience."),
    ],
  },
  {
    id: "care",
    title: "Care, on stage",
    note: "A stage play and care demonstration brought the everyday reality of caregiving into the room.",
    photos: [
      photo("MCA2026_27.jpg", "A care demonstration on stage: caregiver and patient."),
      photo("MCA2026_28.jpg", "The care drama: a caregiver feeding a patient."),
      photo("MCA2026_29.jpg", "An emotional moment in the stage drama."),
      photo("MCA2026_30.jpg", "A caregiver demonstration with a first-aid kit."),
    ],
  },
  {
    id: "rooms",
    title: "Panels, rooms and pitches",
    note: "Clinical governance, healthy ageing and the Pitch & Demo Room, running through the day.",
    photos: [
      photo("MCA2026_31.jpg", "The Care as Infrastructure panel."),
      photo("MCA2026_32.jpg", "A panellist mid-answer."),
      photo("MCA2026_36.jpg", "The panel gathers for a group photograph."),
      photo("MCA2026_42.jpg", "The Clinical Governance panel, gifts in hand."),
      photo("MCA2026_48.jpg", "The Pitch & Demo Room in session."),
      photo("MCA2026_49.jpg", "A packed Healthy Ageing breakout."),
      photo("MCA2026_50.jpg", "The Healthy Ageing panel."),
      photo("MCA2026_51.jpg", "The Pitch Room, mid-pitch."),
    ],
  },
  {
    id: "people",
    title: "The people in the room",
    note: "Conversations, recognitions and the moments between sessions.",
    photos: [
      photo("MCA2026_11.jpg", "A participant in conversation with an elder, camera crew behind."),
      photo("MCA2026_12.jpg", "A laugh shared between friends."),
      photo("MCA2026_13.jpg", "A speaker in batik and a guest in pink, checking a phone."),
      photo("MCA2026_14.jpg", "Two guests share a laugh in the audience."),
      photo("MCA2026_15.jpg", "A host and an elder in ankara at the backdrop."),
      photo("MCA2026_33.jpg", "A host with the Homecare Framework book and a guest."),
      photo("MCA2026_34.jpg", "The guest of honour and a guest in white at the backdrop."),
      photo("MCA2026_35.jpg", "Three speakers on the red carpet."),
      photo("MCA2026_37.jpg", "Front-row dignitaries listening."),
      photo("MCA2026_38.jpg", "The host welcomes the guest of honour."),
      photo("MCA2026_40.jpg", "The hall in wide view: stage, audience and sponsor screens."),
      photo("MCA2026_41.jpg", "A gift presentation on stage."),
      photo("MCA2026_43.jpg", "The host with two guests."),
      photo("MCA2026_44.jpg", "The host and guests by the Care as Infrastructure screen."),
      photo("MCA2026_45.jpg", "The host with an elder in a white cap."),
      photo("MCA2026_46.jpg", "Seven women, one shared laugh."),
      photo("MCA2026_47.jpg", "Speakers in conversation by the Homecare Framework display."),
      photo("MCA2026_53.jpg", "The host in conversation with a guest in the front row."),
      photo("MCA2026_54.jpg", "A guest speaks at the podium."),
      photo("MCA2026_56.jpg", "The host, moved, is acknowledged by the room."),
      photo("MCA2026_57.jpg", "An emotional embrace on stage."),
      photo("MCA2026_58.jpg", "The final group photograph."),
      photo("MCA2026_59.jpg", "The host and a guest in teal."),
      photo("MCA2026_60.jpg", "A selfie to close the day."),
    ],
  },
];

const BASE_GALLERY_PHOTOS = GALLERY_CHAPTERS.flatMap((chapter) => chapter.photos);

/**
 * A second, higher-resolution set of the same 60 scenes. The public gallery
 * shows both sets, so the page carries 120 photographs in total.
 */
export const EXTRA_GALLERY_PHOTOS: GalleryPhoto[] = BASE_GALLERY_PHOTOS.map((item) => ({
  ...item,
  src: item.src.replace("/gallery-2026/", "/gallery-2026-extra/"),
}));

export const ALL_GALLERY_PHOTOS = [...BASE_GALLERY_PHOTOS, ...EXTRA_GALLERY_PHOTOS];

/** A wider hand-picked set for the homepage marquee. */
export const GALLERY_MARQUEE = [
  "MCA2026_01.jpg",
  "MCA2026_02.jpg",
  "MCA2026_06.jpg",
  "MCA2026_10.jpg",
  "MCA2026_17.jpg",
  "MCA2026_19.jpg",
  "MCA2026_24.jpg",
  "MCA2026_27.jpg",
  "MCA2026_31.jpg",
  "MCA2026_42.jpg",
  "MCA2026_49.jpg",
  "MCA2026_58.jpg",
].map((file) => image(file));

/** A small, hand-picked set used for the homepage teaser. */
export const GALLERY_TEASER = [
  "MCA2026_01.jpg",
  "MCA2026_17.jpg",
  "MCA2026_24.jpg",
  "MCA2026_27.jpg",
  "MCA2026_42.jpg",
  "MCA2026_49.jpg",
  "MCA2026_52.jpg",
  "MCA2026_58.jpg",
].map((file) => image(file));
