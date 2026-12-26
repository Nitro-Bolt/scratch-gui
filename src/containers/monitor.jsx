import bindAll from 'lodash.bindall';
import React from 'react';
import PropTypes from 'prop-types';
import {injectIntl, intlShape, defineMessages} from 'react-intl';

import {getMonitorMetadata} from '../lib/monitor-adapter.js';
import MonitorComponent from '../components/monitor/monitor.jsx';
import {addMonitorRect, getInitialPosition, resizeMonitorRect, removeMonitorRect} from '../reducers/monitor-layout';
import {getVariable, setVariableValue} from '../lib/variable-utils';
import importCSV from '../lib/import-csv';
import downloadBlob from '../lib/download-blob';
import {Theme} from '../lib/themes';
import SliderPrompt from './slider-prompt.jsx';

import {connect} from 'react-redux';
import VM from 'scratch-vm';

const availableModes = (opcode, valueType) => {
    if (opcode === 'data_listcontents') return ['list'];
    if (opcode === 'data_tablecontents') return ['table'];
    if (opcode !== 'data_variable') return ['default', 'large'];
    if (valueType === 'Array') return ['default'];
    if (valueType === 'Boolean') return ['default', 'large', 'checkbox'];
    if (valueType && valueType !== 'Any') return ['default', 'large'];
    return ['default', 'large', 'slider'];
};

const messages = defineMessages({
    columnPrompt: {
        defaultMessage: 'Which column should be used (1-{numberOfColumns})?',
        description: 'Prompt for which column should be used',
        id: 'gui.monitors.importListColumnPrompt'
    }
});

const getFreshMonitorLayout = (monitorLayout, monitorId, element) => {
    if (Object.prototype.hasOwnProperty.call(monitorLayout.savedMonitorPositions, monitorId)) {
        return monitorLayout;
    }
    const overlay = element.closest('.monitor-overlay');
    if (!overlay) {
        return monitorLayout;
    }
    const monitors = Object.assign({}, monitorLayout.monitors);
    for (const el of overlay.querySelectorAll('[data-id]')) {
        const id = el.getAttribute('data-id');
        if (!Object.prototype.hasOwnProperty.call(monitors, id)) continue;
        const existing = monitors[id];
        const width = el.offsetWidth;
        const height = el.offsetHeight;
        if (width > 0 && height > 0) {
            monitors[id] = {
                upperStart: existing.upperStart,
                lowerEnd: {
                    x: existing.upperStart.x + width,
                    y: existing.upperStart.y + height
                }
            };
        }
    }
    return {
        monitors,
        savedMonitorPositions: monitorLayout.savedMonitorPositions
    };
};

class Monitor extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleDragEnd',
            'handleHide',
            'handleNextMode',
            'handleSetModeToDefault',
            'handleSetModeToLarge',
            'handleSetModeToSlider',
            'handleSetModeToCheckbox',
            'handleSliderPromptClose',
            'handleSliderPromptOk',
            'handleSliderPromptOpen',
            'handleImport',
            'handleExport',
            'setElement'
        ]);
        this.state = {
            sliderPrompt: false
        };
        this.lastWidth = 0;
        this.lastHeight = 0;
    }
    componentDidMount () {
        let rect;

        const isNum = num => typeof num === 'number' && !isNaN(num);
        this.lastWidth = this.element.offsetWidth;
        this.lastHeight = this.element.offsetHeight;

        // Load the VM provided position if not loaded already
        // If a monitor has numbers for the x and y positions, load the saved position.
        // Otherwise, auto-position the monitor.
        if (isNum(this.props.x) && isNum(this.props.y) &&
            !this.props.monitorLayout.savedMonitorPositions[this.props.id]) {
            rect = {
                upperStart: {x: this.props.x, y: this.props.y},
                lowerEnd: {x: this.props.x + this.lastWidth, y: this.props.y + this.lastHeight}
            };
            this.props.addMonitorRect(this.props.id, rect, true /* savePosition */);
        } else { // Newly created user monitor
            const layout = getFreshMonitorLayout(this.props.monitorLayout, this.props.id, this.element);
            rect = getInitialPosition(layout, this.props.id, this.lastWidth, this.lastHeight);
            this.props.addMonitorRect(this.props.id, rect);
            this.props.vm.runtime.requestUpdateMonitor({
                id: this.props.id,
                x: rect.upperStart.x,
                y: rect.upperStart.y
            });
        }
        this.element.style.top = `${rect.upperStart.y}px`;
        this.element.style.left = `${rect.upperStart.x}px`;
    }
    shouldComponentUpdate (nextProps, nextState) {
        if (nextState !== this.state) {
            return true;
        }
        for (const key of Object.getOwnPropertyNames(nextProps)) {
            // Don't need to rerender when other monitors are moved.
            // monitorLayout is only used during initial layout.
            // Using Object.is to tell apart 0 and -0 and avoid unnecessary re-renders for NaN
            if (key !== 'monitorLayout' && !Object.is(nextProps[key], this.props[key])) {
                return true;
            }
        }
        return false;
    }
    componentDidUpdate () {
        // tw: if monitor is not draggable (ie. not in editor), do not calculate size of monitor for performance
        if (!this.props.draggable) {
            return;
        }
        const width = this.element.offsetWidth;
        const height = this.element.offsetHeight;
        if (width !== this.lastWidth || height !== this.lastHeight) {
            this.lastWidth = width;
            this.lastHeight = height;
            this.props.resizeMonitorRect(this.props.id, width, height);
        }
    }
    componentWillUnmount () {
        this.props.removeMonitorRect(this.props.id);
    }
    handleDragEnd (e, {x, y}) {
        const newX = parseInt(this.element.style.left, 10) + x;
        const newY = parseInt(this.element.style.top, 10) + y;
        this.props.onDragEnd(
            this.props.id,
            newX,
            newY
        );
        this.props.vm.runtime.requestUpdateMonitor({
            id: this.props.id,
            x: newX,
            y: newY
        });
    }
    handleHide () {
        this.props.vm.runtime.requestUpdateMonitor({
            id: this.props.id,
            visible: false
        });
    }
    handleNextMode () {
        const modes = availableModes(this.props.opcode, this.getVariableValueType());
        const modeIndex = modes.indexOf(this.props.mode);
        const newMode = modes[(modeIndex + 1) % modes.length];
        this.props.vm.runtime.requestUpdateMonitor({
            id: this.props.id,
            mode: newMode
        });
    }
    handleSetModeToDefault () {
        this.props.vm.runtime.requestUpdateMonitor({
            id: this.props.id,
            mode: 'default'
        });
    }
    handleSetModeToLarge () {
        this.props.vm.runtime.requestUpdateMonitor({
            id: this.props.id,
            mode: 'large'
        });
    }
    handleSetModeToSlider () {
        this.props.vm.runtime.requestUpdateMonitor({
            id: this.props.id,
            mode: 'slider'
        });
    }
    handleSetModeToCheckbox () {
        this.props.vm.runtime.requestUpdateMonitor({
            id: this.props.id,
            mode: 'checkbox'
        });
    }
    getVariableValueType () {
        if (this.props.opcode !== 'data_variable') return 'Any';
        const target = this.props.targetId ?
            this.props.vm.runtime.getTargetById(this.props.targetId) :
            this.props.vm.runtime.getTargetForStage();
        const variable = target && target.variables[this.props.id];
        return variable ? variable.valueType : 'Any';
    }
    handleSliderPromptClose () {
        this.setState({sliderPrompt: false});
    }
    handleSliderPromptOpen () {
        this.setState({sliderPrompt: true});
    }
    handleSliderPromptOk (min, max, isDiscrete) {
        const realMin = Math.min(min, max);
        const realMax = Math.max(min, max);
        this.props.vm.runtime.requestUpdateMonitor({
            id: this.props.id,
            sliderMin: realMin,
            sliderMax: realMax,
            isDiscrete: isDiscrete
        });
        this.handleSliderPromptClose();
    }
    setElement (monitorElt) {
        this.element = monitorElt;
    }
    handleImport () {
        importCSV().then(async ({rows, text}) => {
            const {vm, targetId, id: variableId} = this.props;
            if (this.props.mode === 'table') {
                // For tables, use the entire 2D array
                setVariableValue(vm, targetId, variableId, rows);
            } else {
                // For lists, extract a single column
                const numberOfColumns = rows[0].length;
                let columnNumber = 1;
                if (numberOfColumns > 1) {
                    const msg = this.props.intl.formatMessage(messages.columnPrompt, {numberOfColumns});
                    // prompt() returns Promise in desktop app
                    columnNumber = parseInt(await prompt(msg), 10); // eslint-disable-line no-alert
                }
                let newListValue;
                if (isNaN(columnNumber) || numberOfColumns === 1) {
                    newListValue = text.replace(/\r/g, '').split('\n');
                } else {
                    newListValue = rows.map(row => row[columnNumber - 1])
                        .filter(item => typeof item === 'string'); // CSV importer can leave undefineds
                }
                setVariableValue(vm, targetId, variableId, newListValue);
            }
        });
    }
    handleExport () {
        const {vm, targetId, id: variableId} = this.props;
        const variable = getVariable(vm, targetId, variableId);
        if (this.props.mode === 'table') {
            // For tables, export as CSV with rows and columns
            const text = variable.value.map(row => {
                if (Array.isArray(row)) {
                    return row.join(',');
                }
                return row;
            }).join('\r\n');
            const blob = new Blob([text], {type: 'text/csv;charset=utf-8'});
            downloadBlob(`${variable.name}.csv`, blob);
        } else {
            // For lists, export as newline-separated text
            const text = variable.value.join('\r\n');
            const blob = new Blob([text], {type: 'text/plain;charset=utf-8'});
            downloadBlob(`${variable.name}.txt`, blob);
        }
    }
    render () {
        const monitorProps = getMonitorMetadata(this.props);
        const modes = availableModes(this.props.opcode, this.getVariableValueType());
        const hasModeSwitch = modes.length > 1;
        const isList = this.props.mode === 'list';
        const isTable = this.props.mode === 'table';
        const isEditableList = isList && this.props.opcode === 'data_listcontents';
        return (
            <React.Fragment>
                {this.state.sliderPrompt && <SliderPrompt
                    isDiscrete={this.props.isDiscrete}
                    maxValue={parseFloat(this.props.max)}
                    minValue={parseFloat(this.props.min)}
                    onCancel={this.handleSliderPromptClose}
                    onOk={this.handleSliderPromptOk}
                />}
                <MonitorComponent
                    componentRef={this.setElement}
                    {...monitorProps}
                    opcode={this.props.opcode}
                    draggable={this.props.draggable}
                    height={this.props.height}
                    isDiscrete={this.props.isDiscrete}
                    max={this.props.max}
                    min={this.props.min}
                    mode={this.props.mode}
                    targetId={this.props.targetId}
                    theme={this.props.theme}
                    vm={this.props.vm}
                    width={this.props.width}
                    stageSize={this.props.stageSize}
                    onDragEnd={this.handleDragEnd}
                    editable={isEditableList || isTable}
                    onExport={(isEditableList || isTable) ? this.handleExport : null}
                    onImport={(isEditableList || isTable) ? this.handleImport : null}
                    onHide={this.handleHide}
                    onNextMode={hasModeSwitch ? this.handleNextMode : null}
                    onSetModeToDefault={hasModeSwitch && modes.indexOf('default') !== -1 ?
                        this.handleSetModeToDefault : null}
                    onSetModeToLarge={hasModeSwitch && modes.indexOf('large') !== -1 ?
                        this.handleSetModeToLarge : null}
                    onSetModeToSlider={hasModeSwitch && modes.indexOf('slider') !== -1 ?
                        this.handleSetModeToSlider : null}
                    onSetModeToCheckbox={hasModeSwitch && modes.indexOf('checkbox') !== -1 ?
                        this.handleSetModeToCheckbox : null}
                    onSliderPromptOpen={this.handleSliderPromptOpen}
                />
            </React.Fragment>
        );
    }
}

Monitor.propTypes = {
    addMonitorRect: PropTypes.func.isRequired,
    draggable: PropTypes.bool,
    height: PropTypes.number,
    id: PropTypes.string.isRequired,
    intl: intlShape,
    isDiscrete: PropTypes.bool,
    max: PropTypes.number,
    min: PropTypes.number,
    mode: PropTypes.oneOf(['default', 'slider', 'checkbox', 'large', 'list', 'table']),
    monitorLayout: PropTypes.shape({
        monitors: PropTypes.object,
        savedMonitorPositions: PropTypes.object
    }).isRequired,
    onDragEnd: PropTypes.func.isRequired,
    opcode: PropTypes.string.isRequired,
    params: PropTypes.object,
    removeMonitorRect: PropTypes.func.isRequired,
    resizeMonitorRect: PropTypes.func.isRequired,
    spriteName: PropTypes.string,
    targetId: PropTypes.string,
    theme: PropTypes.instanceOf(Theme),
    toolboxXML: PropTypes.string, // eslint-disable-line react/no-unused-prop-types
    vm: PropTypes.instanceOf(VM),
    width: PropTypes.number,
    x: PropTypes.number,
    y: PropTypes.number,
    stageSize: PropTypes.shape({
        width: PropTypes.number,
        height: PropTypes.number,
        widthDefault: PropTypes.number,
        heightDefault: PropTypes.number,
        scale: PropTypes.number
    }).isRequired
};
Monitor.defaultProps = {
    theme: Theme.light
};
const mapStateToProps = state => ({
    monitorLayout: state.scratchGui.monitorLayout,
    theme: state.scratchGui.theme.theme,
    // render on toolbox updates since changes to the blocks could affect monitor labels, i.e. updated locale
    toolboxXML: state.scratchGui.toolbox.toolboxXML,
    vm: state.scratchGui.vm
});
const mapDispatchToProps = dispatch => ({
    addMonitorRect: (id, rect, savePosition) =>
        dispatch(addMonitorRect(id, rect.upperStart, rect.lowerEnd, savePosition)),
    resizeMonitorRect: (id, newWidth, newHeight) => dispatch(resizeMonitorRect(id, newWidth, newHeight)),
    removeMonitorRect: id => dispatch(removeMonitorRect(id))
});

export default injectIntl(connect(
    mapStateToProps,
    mapDispatchToProps
)(Monitor));
