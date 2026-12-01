// import { useState } from "react";
// import { CaseTabs, EmptyState, Spinner, ValueBlock } from "./PanelParts";
// import type { TestCase, TestResult } from "../../testData/exerciseTypes";
import PassedTestCase from "./outputtab/PassedTestCase";
import ErrorTestResult from "./outputtab/ErrorTestCase";
import FailedTestCase from "./outputtab/FailedTestCase";
import Idle from "./outputtab/Idle";
import Running from "./outputtab/Running";
import RunFailure from "./outputtab/RunFailure";
import RequestFailed from "./outputtab/RequestFailed";
import CrashedTestCase from "./outputtab/CrashedTestCase";
import TotalTestCasesPassed from "./outputtab/TotalTestCasesPassed";
import type { SandboxRunnerExecResult } from "../../types/borrowed/sandboxTypes";
import type { ProblemPageExecuteState } from "../../types/pages/problemPageTypes";


interface OutputTabProps {
  dispatcherData?: SandboxRunnerExecResult | null;
  runState?: ProblemPageExecuteState;
}

export default function OutputTab({ dispatcherData, runState = "idle" }: OutputTabProps) {
  switch (runState) {
      case "idle":    
        return <Idle />;
      case "running": 
        return <Running />;
      case "submitting":
        return <Running />
      case "requestError":   
        return <RequestFailed />;
      case "done":
        if (!dispatcherData) {
          //Check if the result is null. Not certain how this could happen but it's at least covered
          return <RequestFailed />
        } else if (dispatcherData.status != "success") {
          //Request succeeded, but no test cases were able to run
          return <RunFailure result={dispatcherData} />
        } else if (dispatcherData.status == "success" && dispatcherData.testCaseResults[0].status == "error") {
          //Test cases ran and immediately through some sort of error. Display the test case that threw the error
          return <ErrorTestResult result={dispatcherData.testCaseResults[0]} />
        } else if (dispatcherData.status == "success" && dispatcherData.testCaseResults[0].status == "fail" && dispatcherData.testCaseResults[0].actual.exitCode != 0) {
          //Test case ran but failed to compile and returned a non zero exit code
          return <CrashedTestCase result={dispatcherData.testCaseResults[0]} />
        } 
        else if (dispatcherData.status == "success" && dispatcherData.testCaseResults[0].status == "fail") {
          //A test case failed. Display the failed test case
          return <FailedTestCase result = {dispatcherData.testCaseResults[0]} />
        } else if (dispatcherData.status == "success" && dispatcherData.testCaseResults[0].status == "pass") {
          //All test cases passed. Display the test cases that were returned
           return (
          <div>
            <TotalTestCasesPassed numTestCasesPassed={dispatcherData.numTestCasesPassed} numTestCases={dispatcherData.numTestCases} />
            {dispatcherData.testCaseResults.map((tc, i) =>
              tc.status === "pass" && <PassedTestCase key={i} result={tc} />
            )}
          </div>
        );
        }

  }
}