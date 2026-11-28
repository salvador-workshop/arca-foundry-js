"use strict"

const interlockPanelIntegrationsInit = ({ jscad, swcadJs }) => {
    const {
        align,
        translate,
        rotate,
    } = jscad.transforms

    const {
        union,
    } = jscad.booleans

    const { TAU } = jscad.maths.constants

    const {
        standards,
    } = swcadJs.data

    const {
        math,
        position,
    } = swcadJs.calcs

    const {
        reinforcements,
    } = swcadJs.components

    const interlockDovetailPanelModule = require('../interlock-dovetail-panel/index.js')
    const interlockDovetailPanel = interlockDovetailPanelModule.init({ jscad, swcadJs })


    //------------------------------------------------------------
    // Model Internal Functions
    //------------------------------------------------------------


    /**
     * Builds default values and opts for the model
     * @param {*} opts 
     * @returns default values and opts
     * @memberof newModelParent
     * @access private
     */
    const interlockPanelIntegrationsDefaults = () => {
        const interfaceThickness = standards.INTERFACE_THICKNESS
        const fitGap = standards.FIT_GAP

        const defaultValues = {
            constants: {
                bodyTypes: ['solid', 'mesh', 'lattice', 'minimal'],
                positionTypes: ['face', 'side'],
            },
            opts: {
                type: 'simple',
                bodyType: 'solid',
                positionType: 'face',
                omitBottomPanelBeam: false,
                numSupportBrackets: 2,
            },
            dims: {
                size: [
                    math.inchesToMm(3),
                    math.inchesToMm(4),
                ],
                panelThickness: interfaceThickness,
                postThickness: 5,
                dovetailLength: math.inchesToMm(1 / 2),
                fitGap,
                supportBracketDepth: interfaceThickness,
                supportBracketSize: [
                    math.inchesToMm(1 / 2),
                    math.inchesToMm(1 / 4),
                    math.inchesToMm(3 / 8),
                ],
            },
            points: {},
            components: {},
            types: {
                simple: { id: 'simple', desc: 'Simple interlocking panel (dovetail)' },
                segmented: { id: 'segmented', desc: 'Segmented interlocking panel (dovetail)' },
            },
        }

        const defaultOpts = {
            size: defaultValues.dims.size,
            panelThickness: defaultValues.dims.panelThickness,
            postThickness: defaultValues.dims.postThickness,
            dovetailLength: defaultValues.dims.dovetailLength,
            type: defaultValues.opts.type,
            bodyType: defaultValues.opts.bodyType,
            positionType: defaultValues.opts.positionType,
            omitBottomPanelBeam: defaultValues.opts.omitBottomPanelBeam,
            fitGap: defaultValues.dims.fitGap,
            numSupportBrackets: defaultValues.opts.numSupportBrackets,
            supportBracketDepth: defaultValues.dims.supportBracketDepth,
            supportBracketSize: defaultValues.dims.supportBracketSize,
        }

        return {
            opts: defaultOpts,
            vals: defaultValues,
        }
    }


    /**
     * Initializes options with user input
     * @param {*} opts 
     * @returns model properties
     * @memberof newModelParent
     * @access private
     */
    const interlockPanelIntegrationsOpts = (opts) => {
        const defaults = interlockPanelIntegrationsDefaults()

        // User options
        const {
            size = defaults.opts.size,
            panelThickness = defaults.opts.panelThickness,
            postThickness = defaults.opts.postThickness,
            panelLevels,
            dovetailLength = defaults.opts.dovetailLength,
            type = defaults.opts.type,
            bodyType = defaults.opts.bodyType,
            positionType = defaults.opts.positionType,
            omitBottomPanelBeam = defaults.opts.omitBottomPanelBeam,
            fitGap = defaults.opts.fitGap,
            numSupportBrackets = defaults.opts.numSupportBrackets,
            supportBracketDepth = defaults.opts.supportBracketDepth,
            supportBracketSize = defaults.opts.supportBracketSize,
        } = opts

        const initOpts = {
            size,
            panelThickness,
            postThickness,
            panelLevels,
            dovetailLength,
            type,
            bodyType,
            positionType,
            omitBottomPanelBeam,
            fitGap,
            numSupportBrackets,
            supportBracketDepth,
            supportBracketSize,
        }


        return initOpts
    }


    /**
     * Builds model properties from the given opts
     * @param {*} opts 
     * @returns model properties
     * @memberof newModelParent
     * @access private
     */
    const interlockPanelIntegrationsProps = (opts) => {
        const defaults = interlockPanelIntegrationsDefaults()

        const {
            size,
            panelThickness,
            postThickness,
            panelLevels,
            dovetailLength,
            type,
            bodyType,
            positionType,
            omitBottomPanelBeam,
            fitGap,
            numSupportBrackets,
            supportBracketDepth,
            supportBracketSize,
        } = opts

        //----------------------------------------
        // Prop calculations

        const length = size[0]
        const width = size[1]

        let derivedPanelLevels = panelLevels
        if (!panelLevels) {
            derivedPanelLevels = [
                [
                    0,
                    width,
                ]
            ]
        }

        const panelSize = [
            size[0] - (postThickness * 2),
            size[1] - (postThickness * 2),
        ]
        const panelLength = panelSize[0]
        const panelWidth = panelSize[1]

        const supportBracketPoints = []
        const supportBracketDist = panelLength / (numSupportBrackets + 1)
        for (let sbIdx = 0; sbIdx < numSupportBrackets; sbIdx++) {
            const calcIdx = sbIdx + 1
            supportBracketPoints.push([
                supportBracketDist * calcIdx,
                0,
                0,
            ])
        }

        //----------------------------------------
        // Preparing Model Properties, Dimensions

        /** Constant values for model */
        const modelConstants = defaults.vals.constants

        /** Derived user options for the model */
        const modelOpts = {
            type,
            bodyType,
            positionType,
            omitBottomPanelBeam,
            numSupportBrackets,
        }

        /** Various dimensions for model */
        const modelDims = {
            size,
            panelThickness,
            postThickness,
            panelLevels: derivedPanelLevels,
            dovetailLength,
            fitGap,
            supportBracketDepth,
            supportBracketSize,
            length,
            width,
            panelSize,
            panelLength,
            panelWidth,
        }

        /** Various key points for model */
        const modelPoints = {
            supportBracketPoints
        }

        /** Components used by model */
        const modelComponents = defaults.vals.components

        //----------------------------------------
        // MODEL PROPERTIES
        // Properties accessible to all model functions.

        const modelProperties = {
            constants: modelConstants,
            opts: modelOpts,
            dims: modelDims,
            points: modelPoints,
            components: modelComponents,
        }


        return modelProperties
    }


    //------------------------------------------------------------
    // Secondary Modelling Functions
    //------------------------------------------------------------


    //------------------------------------------------------------
    // Primary Modelling Functions
    //------------------------------------------------------------


    /**
     * Generates a new model
     * @param {Object} opts - Options for the model
     * @param {number[]} opts.size - 2D coord (length, width)
     * @param {number} opts.panelThickness
     * @param {number} opts.postThickness
     * @param {number[]} opts.panelLevels - describes top and bottom points for panels.
     * @param {number} opts.dovetailLength
     * @param {string} opts.type
     * @param {string} opts.bodyType - one of ['solid', 'mesh', 'lattice', 'minimal']
     * @param {string} opts.positionType - one of ['face', 'side']
     * @param {boolean} opts.omitBottomPanelBeam
     * @param {number} opts.fitGap
     * @param {number} opts.numSupportBrackets - number of support brackets to render along the top of panels
     * @param {number} opts.supportBracketDepth - distance between top panel level and support bracket level
     * @param {number[]} opts.supportBracketSize - 3D coord (width, height, depth)
     * @returns {Array.<(geom3|Object.<string, geom3>|Object.<string, any>)>} Array with model, parts, and properties
     * @memberof newModelParent
     */
    const interlockPanelIntegrations = (opts) => {
        const initOpts = interlockPanelIntegrationsOpts(opts)
        const modelProperties = interlockPanelIntegrationsProps(initOpts)

        const {
            type,
            bodyType,
            positionType,
            omitBottomPanelBeam,
            numSupportBrackets,
        } = modelProperties.opts

        const {
            size,
            panelThickness,
            postThickness,
            panelLevels,
            dovetailLength,
            fitGap,
            supportBracketDepth,
            supportBracketSize,
            length,
            width,
            panelSize,
            panelLength,
            panelWidth,
        } = modelProperties.dims

        const {
            supportBracketPoints,
        } = modelProperties.points

        //----------------------------------------
        // Initializing sub-components

        const basePanelData = interlockDovetailPanel({
            size,
            panelThickness,
            postThickness,
            panelLevels,
            dovetailLength,
            type,
            bodyType,
            positionType,
            omitBottomPanelBeam,
            fitGap,
        })
        const basePanel = basePanelData[0]
        const basePanelProps = basePanelData[2]
        console.log(basePanelProps)

        let supportBracket = reinforcements.brackets.rightAngleBracket({
            size: supportBracketSize,
            interfaceThickness: panelThickness,
            numReinforcements: 2,
        })[0]
        supportBracket = rotate([0, 0, TAU / 2], supportBracket)


        //----------------------------------------
        // Assembling sub-components

        let panelAssembly = align({
            modes: ['center', 'min', 'min'],
        }, basePanel)

        if (numSupportBrackets > 0) {
            const supportBrackets = supportBracketPoints.map(sbPt => {
                return translate(sbPt, supportBracket)
            })
            const supportBracketSet = union(...supportBrackets)

            const pLevels = basePanelProps.dims.panelLevels
            const supportBracketSets = pLevels.map(pLevelPair => {
                const panelBottom = pLevelPair[0]
                const panelTop = pLevelPair[1]

                return align({
                    modes: ['center', 'max', 'min'],
                    relativeTo: [
                        0,
                        panelTop - supportBracketDepth,
                        0,
                    ]
                }, supportBracketSet)
            })

            panelAssembly = union(
                panelAssembly,
                supportBracketSets,
            )
        }


        const mainModel = position.ctr(panelAssembly)

        const modelParts = {
            mainModel,
            basePanel
        }

        return [mainModel, modelParts, modelProperties]
    }

    return interlockPanelIntegrations
}

module.exports = {
    init: interlockPanelIntegrationsInit
}
