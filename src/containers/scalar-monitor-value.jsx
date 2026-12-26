import bindAll from 'lodash.bindall';
import PropTypes from 'prop-types';
import React from 'react';
import VM from 'scratch-vm';
import {formatMonitorValue} from '../lib/monitor-adapter.js';

class ScalarMonitorValue extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleAfterExecute',
            'setRef'
        ]);
        this.element = null;
        this.lastRawValue = undefined;
        this.lastContent = null;
        this.lastValue = '';
    }
    componentDidMount () {
        this.handleAfterExecute();
        this.props.vm.runtime.on('AFTER_EXECUTE', this.handleAfterExecute);
    }
    componentWillUnmount () {
        this.props.vm.runtime.off('AFTER_EXECUTE', this.handleAfterExecute);
    }
    setRef (element) {
        this.element = element;
    }
    handleAfterExecute () {
        const monitor = this.props.vm.runtime.getMonitorState().get(this.props.id);
        if (!monitor || !monitor.visible) {
            return;
        }
        const content = monitor.monitorContent || null;
        const contentChanged = content !== this.lastContent;
        if (contentChanged && content) {
            this.element.innerHTML = content;
        }
        this.lastContent = content;
        const value = monitor.value;
        const canReuseText = value === null || typeof value !== 'object';
        if (content || (!contentChanged && canReuseText && Object.is(value, this.lastRawValue))) return;
        const formatted = formatMonitorValue(value);
        this.lastRawValue = value;
        if (contentChanged || formatted !== this.lastValue) {
            this.lastValue = formatted;
            this.element.textContent = formatted;
        }
    }
    render () {
        return (
            <div
                className={this.props.className}
                ref={this.setRef}
                style={this.props.style}
            />
        );
    }
}

ScalarMonitorValue.propTypes = {
    className: PropTypes.string,
    id: PropTypes.string.isRequired,
    style: PropTypes.object,
    vm: PropTypes.instanceOf(VM).isRequired
};

export default ScalarMonitorValue;
