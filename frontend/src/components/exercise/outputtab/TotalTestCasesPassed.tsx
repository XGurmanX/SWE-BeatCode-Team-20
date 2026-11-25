interface TotalTestCasesPassed {
    numTestCasesPassed: number,
    numTestCases: number
}

export default function TotalTestCasesPassed({numTestCasesPassed, numTestCases}: TotalTestCasesPassed) {
    return <h3>Passed {numTestCasesPassed}/{numTestCases} Test Cases</h3>
}