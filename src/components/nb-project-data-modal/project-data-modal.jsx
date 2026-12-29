import PropTypes from 'prop-types';
import React from 'react';
import Modal from '../../containers/modal.jsx';
import Box from '../box/box.jsx';
import {defineMessages, FormattedMessage, injectIntl, intlShape} from 'react-intl';

import styles from './project-data-modal.css';

const messages = defineMessages({
    title: {
        defaultMessage: 'Project Data',
        description: 'Title of the project data modal',
        id: 'nb.projectData.title'
    }
});

const ProjectDataModal = props => {

    return (
        <Modal
            className={styles.modalContent}
            onRequestClose={props.onClose}
            contentLabel={props.intl.formatMessage(messages.title)}
            id="projectDataModal"
        >
            <Box className={styles.body}>
                <h3 className={styles.title}>
                    <FormattedMessage
                        defaultMessage="Overview"
                        id="nb.projectData.overview"
                    />
                </h3>
                <div className={styles.row}>
                    <div className={styles.rowElement}>
                        <FormattedMessage
                            defaultMessage="Extensions"
                            id="nb.projectData.extensions"
                        />
                    </div>
                    <div className={styles.rowElement}>
                        {Array.from(props.vm.extensionManager._loadedExtensions).length}
                    </div>
                </div>
                <div className={styles.row}>
                    <div className={styles.rowElement}>
                        <FormattedMessage
                            defaultMessage="Folders"
                            id="nb.projectData.folders"
                        />
                    </div>
                    <div className={styles.rowElement}>
                        {props.vm.runtime.projectFolders.length}
                    </div>
                </div>
                <div className={styles.row}>
                    <div className={styles.rowElement}>
                        <FormattedMessage
                            defaultMessage="Fonts"
                            id="nb.projectData.fonts"
                        />
                    </div>
                    <div className={styles.rowElement}>
                        {props.vm.runtime.fontManager.fonts.length}
                    </div>
                </div>
                <div className={styles.row}>
                    <div className={styles.rowElement}>
                        <FormattedMessage
                            defaultMessage="Targets"
                            id="nb.projectData.targets"
                        />
                    </div>
                    <div className={styles.rowElement}>
                        {props.vm.runtime.targets.length}
                    </div>
                </div>
                <div className={styles.row}>
                    <div className={styles.rowElement}>
                        <FormattedMessage
                            defaultMessage="VM Assets"
                            id="nb.projectData.vmAssets"
                        />
                    </div>
                    <div className={styles.rowElement}>
                        {props.vm.assets.length}
                    </div>
                </div>
                <h3 className={styles.title}>
                    <FormattedMessage
                        defaultMessage="Contents"
                        id="nb.projectData.contents"
                    />
                </h3>
                <div className={styles.row}>
                    <div className={styles.rowElement}>
                        <FormattedMessage
                            defaultMessage="Extensions"
                            id="nb.projectData.extensions"
                        />
                    </div>
                    <div className={styles.rowElement}>
                        {Array.from(props.vm.extensionManager._loadedExtensions).map((extension, i) => (
                            <div key={i}>
                                {extension[0]}
                            </div>
                        ))}
                    </div>
                </div>
                <div className={styles.row}>
                    <div className={styles.rowElement}>
                        <FormattedMessage
                            defaultMessage="Folders"
                            id="nb.projectData.folders"
                        />
                    </div>
                    <div className={styles.rowElement}>
                        {props.vm.runtime.projectFolders.map((folder, i) => (
                            <div key={i}>
                                {folder.name}
                            </div>
                        ))}
                    </div>
                </div>
                <div className={styles.row}>
                    <div className={styles.rowElement}>
                        <FormattedMessage
                            defaultMessage="Fonts"
                            id="nb.projectData.fonts"
                        />
                    </div>
                    <div className={styles.rowElement}>
                        {props.vm.runtime.fontManager.fonts.map((font, i) => (
                            <div
                                style={{
                                    fontFamily: font.family
                                }}
                                className={styles.font}
                                key={i}
                            >
                                {font.family}
                            </div>
                        ))}
                    </div>
                </div>
                <div className={styles.row}>
                    <div className={styles.rowElement}>
                        <FormattedMessage
                            defaultMessage="Targets"
                            id="nb.projectData.targets"
                        />
                    </div>
                    <div className={styles.rowElement}>
                        {props.vm.runtime.targets.map((target, i) => (
                            <div key={i}>
                                {target.sprite.name}
                            </div>
                        ))}
                    </div>
                </div>
                <h3 className={styles.title}>
                    <FormattedMessage
                        defaultMessage="Metadata"
                        id="nb.projectData.meta"
                    />
                </h3>
                <div className={styles.row}>
                    <div className={styles.rowElement}>
                        <FormattedMessage
                            defaultMessage="Format"
                            id="nb.projectData.version"
                        />
                    </div>
                    <div className={styles.rowElement}>
                        {'3.0.0'}
                    </div>
                </div>
                <div className={styles.row}>
                    <div className={styles.rowElement}>
                        <FormattedMessage
                            defaultMessage="VM"
                            id="nb.projectData.vm"
                        />
                    </div>
                    <div className={styles.rowElement}>
                        {'0.2.0'}
                    </div>
                </div>
                <div className={styles.row}>
                    <div className={styles.rowElement}>
                        <FormattedMessage
                            defaultMessage="Platform"
                            id="nb.projectData.platform"
                        />
                    </div>
                    <div className={styles.rowElement}>
                        {props.vm.runtime.platform.name}
                    </div>
                </div>
            </Box>
        </Modal>
    );
};

ProjectDataModal.propTypes = {
    intl: intlShape,
    onClose: PropTypes.func.isRequired,
    vm: PropTypes.any.isRequired
};

export default injectIntl(ProjectDataModal);
