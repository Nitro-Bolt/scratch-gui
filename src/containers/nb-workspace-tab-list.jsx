import PropTypes from 'prop-types';
import React from 'react';
import bindAll from 'lodash.bindall';
import { connect } from 'react-redux';

import WorkspaceTabListComponent from '../components/nb-workspace-tab-list/workspace-tab-list.jsx';

class WorkspaceTabList extends React.Component {
    constructor(props) {
        super(props);
        bindAll(this, [
            'handleToggleOpen'
        ]);
        this.state = {
            isOpen: false
        };
    }

    handleToggleOpen() {
        this.setState({
            isOpen: !this.state.isOpen
        });
    }

    render() {
        return <WorkspaceTabListComponent
            isOpen={this.state.isOpen}
            onClick={this.handleToggleOpen}
            {...this.props}
        />;
    }
}

const mapStateToProps = state => ({
    theme: state.scratchGui.theme.theme,
    tabs: state.scratchGui.vm.editingTarget?.tabs || {},
    activeTab: state.scratchGui.vm.editingTarget?.activeTab,
    editingTarget: state.scratchGui.vm.editingTarget
});

export default connect(
    mapStateToProps
)(WorkspaceTabList);
