import { exec } from "child_process";
import fs from 'node:fs';
import { join, relative } from 'path';

import {
    isDirectory,
    clearInternalDir,
    createDir,
} from './utils/file-system.js'

import { globalConfig } from './configuration/global-config.js'
import { assemblyConfig } from './configuration/assembly-config.js'

const {
    scriptPaths,
    assemblyInputFilenames,
} = assemblyConfig

const {
    mouldSubjectName,
    projectConfigName,
} = assemblyInputFilenames

import {
    utils,
} from './utils/index.js'

const {
    inputDir,
    outputDir,
    internalDir,
    internalWorkspaceDir,
} = utils.directories

const inputProject = process.argv[2]

let detectedProject = false
let errMsg = ''

console.log('----------------------------------------------------------------\n')
console.log('> Preparing to build project in `src/input/`...')

let projId = null
if (!inputProject) {
    errMsg = '> No project specified.'
    console.error(errMsg)
    process.exit()
} else {
    projId = inputProject
}

const directoryListLong = fs.readdirSync(inputDir)
    .map(fileOrDirName => {
        return join(inputDir, fileOrDirName);
    })
    .filter(isDirectory);

const directoryList = directoryListLong.map(longDir => {
    const displayDir = relative(inputDir, longDir)
    return displayDir
})

let projInputDir = null
if (directoryList.includes(projId)) {
    detectedProject = true
    projInputDir = join(inputDir, projId)
} else {
    console.log(`> Project "${projId}" not found.`)
    process.exit()
}

console.log(`> Found project "${projId}". Setting up build...`)

if (detectedProject) {
    // read project data
    const cfgPath = join(projInputDir, projectConfigName)
    const rawCfgData = fs.readFileSync(cfgPath);
    const cfgData = JSON.parse(rawCfgData)

    let projectType = 'basicBox'
    if (cfgData && cfgData.type) {
        projectType = cfgData.type
    }

    // set up output directory
    const projOutputDir = join(outputDir, projId)
    createDir(projOutputDir)

    // set up internal directory
    createDir(internalDir)

    // set up internal workspace directory
    const projInternalDir = internalWorkspaceDir
    clearInternalDir()
    createDir(projInternalDir)

    // copy data into internal dir
    try {
        const cfgDestPath = join(projInternalDir, projectConfigName)
        fs.copyFileSync(cfgPath, cfgDestPath)

        const baseIndexDestPath = join(projInternalDir, 'index.js')
        if (projectType == 'mouldTwoPart') {
            const modelPath = join(projInputDir, mouldSubjectName)
            const modelDestPath = join(projInternalDir, mouldSubjectName)
            fs.copyFileSync(modelPath, modelDestPath)
            fs.copyFileSync(scriptPaths.mouldTwoPart, baseIndexDestPath)
        } else if (projectType == 'mouldOnePart') {
            const modelPath = join(projInputDir, mouldSubjectName)
            const modelDestPath = join(projInternalDir, mouldSubjectName)
            fs.copyFileSync(modelPath, modelDestPath)
            fs.copyFileSync(scriptPaths.mouldOnePart, baseIndexDestPath)
        } else if (projectType == 'oneLevelShelf') {
            fs.copyFileSync(scriptPaths.oneLevelShelf, baseIndexDestPath)
        } else if (projectType == 'openTwoLevelShelf') {
            fs.copyFileSync(scriptPaths.openTwoLevelShelf, baseIndexDestPath)
        } else if (projectType == 'twoLevelShelf') {
            fs.copyFileSync(scriptPaths.twoLevelShelf, baseIndexDestPath)
        } else if (projectType == 'basicBoxHanger') {
            fs.copyFileSync(scriptPaths.basicBoxHanger, baseIndexDestPath)
        } else {
            // default to "basic-box"
            fs.copyFileSync(scriptPaths.basicBox, baseIndexDestPath)
        }
    } catch (err) {
        console.error(err);
    }

    // run JSCAD
    // const cmdString = `npx jscad src/input/${projId}/ -o output/${projId}/${projId}.stl`
    const cmdString = `npx jscad ${internalWorkspaceDir}/ -gp -o output/${projId}/${projId}.stl`
    exec(cmdString, (err, stdout, stderr) => {
        if (err) {
            console.error("Error:");
            console.error(err);
        }
        console.log(stdout);
        console.error(stderr);
    });
} else {
    errMsg = '> Project not found!'
    console.error(errMsg)
}
