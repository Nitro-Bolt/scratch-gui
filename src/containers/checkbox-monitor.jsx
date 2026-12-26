import PropTypes from 'prop-types';
import React from 'react';
import VM from 'scratch-vm';
import {connect} from 'react-redux';
import bindAll from 'lodash.bindall';

import {setVariableValue} from '../lib/variable-utils';
import {getMonitorValue} from '../lib/monitor-adapter.js';
import CheckboxMonitorComponent from '../components/monitor/checkbox-monitor.jsx';

class CheckboxMonitor extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, ['handleCheckboxUpdate', 'handleAfterExecute']);
        this.state = {value: Boolean(getMonitorValue(props.vm, props.id))};
    }
    componentDidMount () {
        this.props.vm.runtime.on('AFTER_EXECUTE', this.handleAfterExecute);
    }
    componentWillUnmount () {
        this.props.vm.runtime.off('AFTER_EXECUTE', this.handleAfterExecute);
    }
    handleAfterExecute () {
        const monitor = this.props.vm.runtime.getMonitorState().get(this.props.id);
        const value = Boolean(monitor?.value);
        if (monitor?.visible && value !== this.state.value) this.setState({value});
    }
    handleCheckboxUpdate (event) {
        const value = event.target.checked;
        setVariableValue(this.props.vm, this.props.targetId, this.props.id, value);
        this.setState({value});
    }
    render () {
        const {
            vm, // eslint-disable-line no-unused-vars
            ...componentProps
        } = this.props;
        return (
            <CheckboxMonitorComponent
                {...componentProps}
                value={this.state.value}
                onCheckboxUpdate={this.handleCheckboxUpdate}
            />
        );
    }
}

CheckboxMonitor.propTypes = {
    id: PropTypes.string.isRequired,
    targetId: PropTypes.string,
    vm: PropTypes.instanceOf(VM).isRequired
};

const mapStateToProps = state => ({vm: state.scratchGui.vm});

export default connect(mapStateToProps)(CheckboxMonitor);
