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
            isOpen: false,
            tabs: props.tabs,
            activeTab: props.activeTab
        };

        props.runtime.addListener('WORKSPACE_TABS_UPDATE', (tabs) => {
            this.setState({ tabs });
        });
        props.runtime.addListener('WORKSPACE_ACTIVE_TAB_UPDATE', (activeTab) => {
            this.setState({ activeTab });
        });
    }

    handleToggleOpen() {
        this.setState({
            isOpen: !this.state.isOpen
        });
    }

    render() {
        const {
            activeTab,
            runtime,
            tabs,
            ...componentProps
        } = this.props;
        return <WorkspaceTabListComponent
            activeTab={this.state.activeTab}
            isOpen={this.state.isOpen}
            onClick={this.handleToggleOpen}
            tabs={this.state.tabs}
            {...componentProps}
        />;
    }
}

const mapStateToProps = state => ({
    theme: state.scratchGui.theme.theme,
    tabs: state.scratchGui.vm.editingTarget?.tabs || {},
    activeTab: state.scratchGui.vm.editingTarget?.activeTab,
    editingTarget: state.scratchGui.vm.editingTarget,
    runtime: state.scratchGui.vm.runtime
});

export default connect(
    mapStateToProps
)(WorkspaceTabList);
