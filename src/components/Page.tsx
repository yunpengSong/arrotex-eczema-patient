import {
  storyblokEditable,
  StoryblokServerComponent,
  type SbBlokData,
} from "@storyblok/react/rsc";

type PageBlok = SbBlokData & { body?: SbBlokData[] };

// The footer is rendered globally from the layout (backed by the "footer"
// story), so footer bloks embedded in page content are skipped to avoid
// rendering it twice.
const Page = ({ blok }: { blok: PageBlok }) => (
  <main {...storyblokEditable(blok)}>
    {blok.body
      ?.filter((nestedBlok) => nestedBlok.component !== "footer")
      .map((nestedBlok) => (
        <StoryblokServerComponent blok={nestedBlok} key={nestedBlok._uid} />
      ))}
  </main>
);

export default Page;
