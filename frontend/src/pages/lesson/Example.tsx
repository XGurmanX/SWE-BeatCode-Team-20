import CodeExampleEditor from "../../components/example/codeExampleEditor/CodeExampleEditor";
import ExerciseExplanation from "../../components/example/ExampleExplanation";


export default function Example() {
  return (
    <div className="flex h-full gap-2 p-2">
      <aside className="h-full w-1/3 min-w-80">
        <ExerciseExplanation />
      </aside>

      <div className="flex w-2/3 min-w-0 flex-col">
        <CodeExampleEditor />
      </div>
    </div>
  );
}