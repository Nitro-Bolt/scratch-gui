import PropTypes from 'prop-types';
import React from 'react';
import VM from 'scratch-vm';
import {connect} from 'react-redux';
import bindAll from 'lodash.bindall';

import {setVariableValue} from '../lib/variable-utils';
import CheckboxMonitorComponent from '../components/monitor/checkbox-monitor.jsx';

class CheckboxMonitor extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, ['handleCheckboxUpdate']);
    }
    handleCheckboxUpdate (event) {
        setVariableValue(this.props.vm, this.props.targetId, this.props.id, event.target.checked);
    }
    render () {
        const {
            vm, // eslint-disable-line no-unused-vars
            ...componentProps
        } = this.props;
        return (
            <CheckboxMonitorComponent
                {...componentProps}
                onCheckboxUpdate={this.handleCheckboxUpdate}
            />
        );
    }
}

CheckboxMonitor.propTypes = {
    id: PropTypes.string.isRequired,
    targetId: PropTypes.string,
    value: PropTypes.bool.isRequired,
    vm: PropTypes.instanceOf(VM).isRequired
};

const mapStateToProps = state => ({vm: state.scratchGui.vm});

export default connect(mapStateToProps)(CheckboxMonitor);
