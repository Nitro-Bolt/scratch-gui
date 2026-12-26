import OpcodeLabels from './opcode-labels.js';
import {safeStringify} from './tw-safe-stringify.js';

const isUndefined = a => typeof a === 'undefined';

/**
 * @param {unknown} value
 * @returns {string}
 */
export const formatMonitorValue = value => {
    // If value is a normal, round it to six decimal places. -0 is handled in safeStringify, so don't break it here.
    if (typeof value === 'number' && !Object.is(value, -0)) {
        value = Number(value.toFixed(6));
    }

    // Convert scalars to a string now. That should help avoid unnecessary re-renders in a few edge cases.
    return safeStringify(value);
};

/**
 * @param {object} block
 * @param {string} block.id
 * @param {string|null} [block.spriteName]
 * @param {string} block.opcode
 * @param {object} [block.params]
 * @param {import('scratch-vm')} [block.vm]
 * @returns {{id: string, label: string, category: string}}
 */
export const getMonitorMetadata = ({id, spriteName, opcode, params, targetId, vm}) => {
    // Extension monitors get their labels from the Runtime through `getLabelForOpcode`.
    // Other monitors' labels are hard-coded in `OpcodeLabels`.
    let {label, category, color, labelFn} =
        (vm && vm.runtime.getLabelForOpcode(opcode)) || OpcodeLabels.getLabel(opcode);

    if (vm && opcode === 'data_variable') {
        const target = targetId ? vm.runtime.getTargetById(targetId) : vm.runtime.getTargetForStage();
        const variable = target && target.variables[id];
        if (variable && variable.colour) color = variable.colour;
    }

    // Use labelFn if provided for dynamic labelling (e.g. variables)
    if (!isUndefined(labelFn)) label = labelFn(params);

    // Append sprite name for sprite-specific monitors
    if (spriteName) {
        label = `${spriteName}: ${label}`;
    }

    return color ? {id, label, category, color} : {id, label, category};
};

/**
 * @param {import('scratch-vm')} vm
 * @param {string} id
 * @returns {unknown}
 */
export const getMonitorValue = (vm, id) => {
    const monitor = vm.runtime.getMonitorState().get(id);
    return monitor ? monitor.value : undefined;
};
