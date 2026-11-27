import { useEffect, useState } from "react";
import { useBackend } from "./useBackend";
import type { TestCase } from "../types/borrowed/data/testCaseType";


interface UseTestCasesProps {
    unitId: string | undefined,
    lessonId: string | undefined,
    problemId: string | undefined
} 


export default function useTestCases({unitId, lessonId, problemId}: UseTestCasesProps) {
    const [state, setState] = useState<"Running" | "Finished" | "Error">("Running")
    const [testCases, setTestCases] = useState<TestCase[] | null>(null)
    const {backendFetch} = useBackend()

    useEffect(()=>{
        async function load() {
            try {
                setState("Running")
                console.log(`Sending request ${unitId} ${lessonId} ${problemId}`)
                const data = await backendFetch<TestCase[]>("/dispatcher/testCases", "PUT", {
                    unitId,
                    lessonId,
                    questionId: problemId
                })
                setTestCases(data)
                setState("Finished")
            } catch (err) {
                console.error(err)
                setState("Error")
            }
        } 

        load()
    },[unitId, lessonId, problemId, backendFetch])

    return {testCases, state}
}