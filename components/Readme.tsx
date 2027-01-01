import Box from "@/components/ui/Box";
import { profile } from "@/content/profile";

export default function Readme() {
  return (
    <section aria-label="README">
      <Box header={<span className="font-mono text-xs">{profile.handle} / README.md</span>}>
        <div className="space-y-2 text-base text-fg">
          {profile.readme.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </Box>
    </section>
  );
}
