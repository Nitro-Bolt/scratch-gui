import OpcodeLabels from './opcode-labels.js';
import {safeStringify} from './tw-safe-stringify.js';

const isUndefined = a => typeof a === 'undefined';

/**
 * Convert monitors from VM format to what the GUI needs to render.
 * - Convert opcode to a label and a category
 * @param {string} block.id - The id of the monitor block
 * @param {string} block.spriteName - Present only if the monitor applies only to the sprite
 *     with given target ID. The name of the target sprite when the monitor was created
 * @param {string} block.opcode - The opcode of the monitor
 * @param {object} block.params - Extra params to the monitor block
 * @param {string|number|Array} block.value - The monitor value
 * @param {?string} block.targetId - The ID of the target that owns a local variable
 * @param {?string} block.monitorContent - Custom HTML to show instead of the value
 * @param {VirtualMachine} block.vm - the VM instance which owns the block
 * @return {object} The adapted monitor with label and category
 */
export default function ({id, mode, spriteName, opcode, params, value, monitorContent, targetId, vm}) {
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

    // If value is a normal, round it to six decimal places. -0 is handled in safeStringify, so don't break it here.
    if (typeof value === 'number' && !Object.is(value, -0)) {
        value = Number(value.toFixed(6));
    }

    // Convert scalars to a string now. That should help avoid unnecessary re-renders in a few edge cases.
    // For lists, we stringify when we display the list row instead of doing a full list copy on every change.
    if (mode !== 'list' && mode !== 'table' && mode !== 'checkbox') {
        value = safeStringify(value);
    }

    return {id, label, category, color, value, monitorContent: monitorContent || null};
}
