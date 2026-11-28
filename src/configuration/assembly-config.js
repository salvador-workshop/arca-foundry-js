import { join } from 'path';

import {
    utils
} from '../utils/index.js'

//----------------------------------------
// Assembly / Project Types
//----------------------------------------


const projectTypes = {
    basicBox: { id: 'basic-box', description: '' },
    basicBoxHanger: { id: 'basic-box-hanger', description: '' },
    mouldOnePart: { id: 'mould-one-part', description: '' },
    mouldTwoPart: { id: 'mould-two-part', description: '' },
    oneLevelShelf: { id: 'one-level-shelf', description: '' },
    openTwoLevelShelf: { id: 'open-two-level-shelf', description: '' },
    twoLevelShelf: { id: 'two-level-shelf', description: '' },
}


//----------------------------------------
// Standard Paths and Filenames
//----------------------------------------


const projectScriptNames = {}
const projectScriptPaths = {}

for (const projType in projectTypes) {
    const currentProjScriptName = `${projectTypes[projType].id}.js`
    projectScriptNames[projType] = currentProjScriptName
    projectScriptPaths[projType] = join(utils.directories.assemblyScriptDir, currentProjScriptName)
}

const assemblyInputFilenames = {
    mouldSubjectName: 'model.stl',
    projectConfigName: 'config.json',
}


//----------------------------------------
// Exports
//----------------------------------------


export const assemblyConfig = {
    projectTypes,
    scriptNames: projectScriptNames,
    scriptPaths: projectScriptPaths,
    assemblyInputFilenames,
}