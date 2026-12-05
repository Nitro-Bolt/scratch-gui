import PropTypes from 'prop-types';
import React from 'react';
import bindAll from 'lodash.bindall';

import WorkspaceTabListComponent from '../components/nb-workspace-tab-list/workspace-tab-list.jsx';
import { connect } from 'react-redux';

class WorkspaceTabList extends React.Component {
    constructor(props) {
        super(props);
        bindAll(this, [
            'handleToggleOpen'
        ]);
        this.state = {
            isOpen: false,
            tabs: []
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
            tabs={this.state.tabs}
            {...this.props}
        />;
    }
}

const mapStateToProps = state => ({
    theme: state.scratchGui.theme.theme
});

export default connect(
    mapStateToProps
)(WorkspaceTabList);
