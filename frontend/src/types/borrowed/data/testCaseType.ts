export type TestCase = {
    testName: string,
    commandArgs: string[],
    expected: {
        stdout: string
    },
    isSubmissionOnly: boolean,
    isSecret: boolean   
}