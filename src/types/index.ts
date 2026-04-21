export type Song = {
  id: string;
  title: string;
  fileName: string;
  localUri: string;
};

export type Setlist = {
  id: string;
  name: string;
  songIds: string[];
};

export type LibraryStackParamList = {
  Library: undefined;
  PDFViewer: { localUri: string; title: string };
};

export type SetlistsStackParamList = {
  Setlists: undefined;
  SetlistDetail: { setlistId: string };
  PDFViewer: { localUri: string; title: string };
};

export type SettingsStackParamList = {
  Settings: undefined;
};

export type RootTabParamList = {
  LibraryTab: undefined;
  SetlistsTab: undefined;
  SettingsTab: undefined;
};
