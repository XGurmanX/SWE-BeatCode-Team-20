import Editor from "@monaco-editor/react"
import { useState } from "react"

function Problem() {
    const starterCode = ""
    const [code, setCode] = useState(starterCode);
    console.log(code)
    return (
        <div className="flex flex-row w-auto h-full">
            <div className="w-1/3 h-full"></div>
            <div className="w-2/3 h-full">
                <Editor 
                height="100%" 
                defaultLanguage="javascript" 
                defaultValue={starterCode}
                theme="vs-dark"
                onChange={(value) => setCode(value ?? "")}
                />
            </div>
        </div>
    )
}

export default Problem