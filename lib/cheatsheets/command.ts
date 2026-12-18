export type CommandRow = {
  task: string;
  command: string;
  note?: string;
  warn?: string;
  asked?: boolean;
};

export type CommandPattern = {
  title: string;
  why?: string;
  warn?: string;
  code: string;
  lang?: string;
};

export type CommandAnswer = {
  q: string;
  a: string;
};

export type CommandSection = {
  id: string;
  title: string;
  blurb: string;
  rows?: CommandRow[];
  patterns?: CommandPattern[];
  answers?: CommandAnswer[];
};

export type CommandSheetData = {
  kicker: string;
  title: string;
  subtitle: string;
  sections: CommandSection[];
};
