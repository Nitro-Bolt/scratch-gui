import PropTypes from 'prop-types';
import React, { useEffect } from 'react';
import bindAll from 'lodash.bindall';
import { connect } from 'react-redux';

import WorkspaceTabListComponent from '../components/nb-workspace-tab-list/workspace-tab-list.jsx';

class WorkspaceTabList extends React.Component {
    constructor(props) {
        super(props);
        bindAll(this, [
            'handleToggleOpen',
            'handleSetEditingId',
            'handleSetEditingName',
            'handleRecolor'
        ]);
        this.state = {
            isOpen: false,
            tabs: props.tabs,
            activeTab: props.activeTab,
            editingId: null,
            editingName: ""
        };

        props.runtime.addListener('WORKSPACE_TABS_UPDATE', (tabs) => {
            this.setState({ tabs });
        });
        props.runtime.addListener('WORKSPACE_ACTIVE_TAB_UPDATE', (activeTab) => {
            this.setState({ activeTab });
        });
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps && nextProps.editingTargetId !== this.props.editingTargetId) {
            this.handleSetEditingId(null);
            const target = nextProps.sprites?.[nextProps.editingTargetId] ?? nextProps.stage;
            this.setState({
                tabs: target?.tabs ?? {},
                activeTab: target?.activeTab
            });
        }
    }

    handleToggleOpen() {
        this.setState({
            isOpen: !this.state.isOpen
        });
    }

    handleSetEditingId(tabId) {
        this.setState({
            editingId: tabId,
            editingName: this.state.tabs[tabId] ? this.state.tabs[tabId].title : ""
        });
    }

    handleSetEditingName(name) {
        this.setState({
            editingName: name
        });
    }

    handleRecolor(tabId) {
        const input = document.createElement("input");
        input.type = "color";
        input.value = this.state.tabs[tabId].colour ?? "#636363";
        input.click();
        const listener = (e) => {
            input.removeEventListener("input", listener);
            this.props.editingTarget.recolourTab(tabId, e.currentTarget.value);
        };
        input.addEventListener("input", listener);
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
            editingId={this.state.editingId}
            editingName={this.state.editingName}
            tabs={this.state.tabs}
            isOpen={this.state.isOpen}
            onClick={this.handleToggleOpen}
            onSetEditingId={this.handleSetEditingId}
            onSetEditingName={this.handleSetEditingName}
            onRecolor={this.handleRecolor}
            {...componentProps}
        />;
    }
}

const mapStateToProps = state => ({
    tabs: state.scratchGui.vm.editingTarget?.tabs || {},
    activeTab: state.scratchGui.vm.editingTarget?.activeTab,
    editingTarget: state.scratchGui.vm.editingTarget,
    editingTargetId: state.scratchGui.targets.editingTarget,
    isRtl: state.locales.isRtl,
    sprites: state.scratchGui.targets.sprites,
    stage: state.scratchGui.targets.stage,
    runtime: state.scratchGui.vm.runtime
});

export default connect(
    mapStateToProps
)(WorkspaceTabList);
