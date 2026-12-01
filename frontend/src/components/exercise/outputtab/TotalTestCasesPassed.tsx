interface TotalTestCasesPassedProps {
    numTestCasesPassed: number;
    numTestCases: number;
}

export default function TotalTestCasesPassed({ numTestCasesPassed, numTestCases }: TotalTestCasesPassedProps) {
    const allPassed = numTestCasesPassed === numTestCases;

    return (
        <div className="flex items-baseline gap-2">
            <h3 className={`text-lg font-semibold ${allPassed ? "text-success" : "text-red-400"}`}>
                {allPassed ? "All tests passed" : "Some tests failed"}
            </h3>
            <span className="text-sm text-muted">
                {numTestCasesPassed} / {numTestCases} passed
            </span>
        </div>
    );
}