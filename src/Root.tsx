import { Composition, Folder, Still } from "remotion";
import { StanleyThumb } from "./episodes/StanleyThumb";
import { StanleyShort, SHORTS, shortFrames } from "./episodes/StanleyShorts";
import { Stanley, STANLEY_FRAMES } from "./episodes/Stanley";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Stanley-Hotel" component={Stanley} durationInFrames={STANLEY_FRAMES} fps={30} width={1920} height={1080} />
      <Still id="Stanley-Thumb" component={StanleyThumb} width={1280} height={720} />
      <Folder name="Shorts">
        {Object.entries(SHORTS).map(([id, p]) => (
          <Composition key={id} id={id} component={StanleyShort} durationInFrames={shortFrames(p)} fps={30} width={1080} height={1920} defaultProps={p} />
        ))}
      </Folder>
    </>
  );
};
