import {
    readFileSync,
} from 'node:fs';
import { join } from 'path';

import {
    utils
} from '../utils/index.js'


//----------------------------------------
// Configuration
//----------------------------------------


const globalConfigFileName = 'arca.config.json'
const globalConfigPath = join(utils.directories.rootDir, globalConfigFileName)

const arcaConfigJsonContent = readFileSync(globalConfigPath);
const arcaConfig = JSON.parse(arcaConfigJsonContent);

// console.log(arcaConfigJsonContent);
// console.log(arcaConfig);
// console.log(typeof arcaConfig);


//----------------------------------------
// Exports
//----------------------------------------


export const globalConfig = {
    globalConfigFileName,
    globalConfigPath,
    ...arcaConfig,
}