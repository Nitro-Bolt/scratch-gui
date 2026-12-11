import LazyScratchBlocks from './tw-lazy-scratch-blocks';
import {defaultBlockColors} from './themes';

const categorySeparator = '<sep gap="36"/>';

const blockSeparator = '<sep gap="36"/>'; // At default scale, about 28px

const numberShadow = (value) => {
    value = value ?? '';
    return `<shadow type="math_number"><field name="NUM">${value}</field></shadow>`;
};
const textShadow = (value) => {
    value = value ?? '';
    return `<shadow type="text"><field name="TEXT">${value}</field></shadow>`;
};

const translate = (id, english) => {
    if (LazyScratchBlocks.isLoaded()) {
        return LazyScratchBlocks.get().ScratchMsgs.translate(id, english);
    }
    return english;
};

/* eslint-disable no-unused-vars */
const motion = function (isInitialSetup, isStage, targetId, colors, nbBlocks = true) {
    const stageSelected = translate(
        'MOTION_STAGE_SELECTED',
        'Stage selected: no motion blocks'
    );
    // Note: the category's secondaryColour matches up with the blocks' tertiary color, both used for border color.
    return `
    <category name="%{BKY_CATEGORY_MOTION}" id="motion" colour="${colors.primary}" secondaryColour="${colors.tertiary}">
        ${isStage ? `
        <label text="${stageSelected}"></label>
        ` : `
        <block type="motion_movesteps">
            <value name="STEPS">
                ${numberShadow(10)}
            </value>
        </block>
        <block type="motion_turnright">
            <value name="DEGREES">
                <shadow type="math_angle">
                    <field name="NUM">15</field>
                </shadow>
            </value>
        </block>
        <block type="motion_turnleft">
            <value name="DEGREES">
                <shadow type="math_angle">
                    <field name="NUM">15</field>
                </shadow>
            </value>
        </block>
        ${blockSeparator}
        <block type="motion_goto">
            <value name="TO">
                <shadow type="motion_goto_menu">
                </shadow>
            </value>
        </block>
        <block type="motion_gotoxy">
            <value name="X">
                <shadow id="movex" type="math_number">
                    <field name="NUM">0</field>
                </shadow>
            </value>
            <value name="Y">
                <shadow id="movey" type="math_number">
                    <field name="NUM">0</field>
                </shadow>
            </value>
        </block>
        <block type="motion_glideto" id="motion_glideto">
            <value name="SECS">
                ${numberShadow(1)}
            </value>
            <value name="TO">
                <shadow type="motion_glideto_menu">
                </shadow>
            </value>
        </block>
        <block type="motion_glidesecstoxy">
            <value name="SECS">
                ${numberShadow(1)}
            </value>
            <value name="X">
                <shadow id="glidex" type="math_number">
                    <field name="NUM">0</field>
                </shadow>
            </value>
            <value name="Y">
                <shadow id="glidey" type="math_number">
                    <field name="NUM">0</field>
                </shadow>
            </value>
        </block>
        ${blockSeparator}
        <block type="motion_pointindirection">
            <value name="DIRECTION">
                <shadow type="math_angle">
                    <field name="NUM">90</field>
                </shadow>
            </value>
        </block>
        <block type="motion_pointtowards">
            <value name="TOWARDS">
                <shadow type="motion_pointtowards_menu">
                </shadow>
            </value>
        </block>
        ${blockSeparator}
        <block type="motion_changexby">
            <value name="DX">
                ${numberShadow(10)}
            </value>
        </block>
        <block type="motion_setx">
            <value name="X">
                <shadow id="setx" type="math_number">
                    <field name="NUM">0</field>
                </shadow>
            </value>
        </block>
        <block type="motion_changeyby">
            <value name="DY">
                ${numberShadow(10)}
            </value>
        </block>
        <block type="motion_sety">
            <value name="Y">
                <shadow id="sety" type="math_number">
                    <field name="NUM">0</field>
                </shadow>
            </value>
        </block>
        ${blockSeparator}
        <block type="motion_ifonedgebounce"/>
        ${blockSeparator}
        <block type="motion_setrotationstyle"/>
        ${blockSeparator}
        <block id="${targetId}_xposition" type="motion_xposition"/>
        <block id="${targetId}_yposition" type="motion_yposition"/>
        <block id="${targetId}_direction" type="motion_direction"/>`}
        ${categorySeparator}
    </category>
    `;
};

const xmlEscape = function (unsafe) {
    return unsafe.replace(/[<>&'"]/g, c => {
        switch (c) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case '\'': return '&apos;';
        case '"': return '&quot;';
        }
    });
};

const looks = function (isInitialSetup, isStage, targetId, costumeName, backdropName, colors, nbBlocks = true) {
    const hello = translate('LOOKS_HELLO', 'Hello!');
    const hmm = translate('LOOKS_HMM', 'Hmm...');
    // Note: the category's secondaryColour matches up with the blocks' tertiary color, both used for border color.
    return `
    <category name="%{BKY_CATEGORY_LOOKS}" id="looks" colour="${colors.primary}" secondaryColour="${colors.tertiary}">
        ${isStage ? '' : `
        <block type="looks_sayforsecs">
            <value name="MESSAGE">
                <shadow type="text">
                    <field name="TEXT">${hello}</field>
                </shadow>
            </value>
            <value name="SECS">
                ${numberShadow(2)}
            </value>
        </block>
        <block type="looks_say">
            <value name="MESSAGE">
                <shadow type="text">
                    <field name="TEXT">${hello}</field>
                </shadow>
            </value>
        </block>
        <block type="looks_thinkforsecs">
            <value name="MESSAGE">
                <shadow type="text">
                    <field name="TEXT">${hmm}</field>
                </shadow>
            </value>
            <value name="SECS">
                ${numberShadow(2)}
            </value>
        </block>
        <block type="looks_think">
            <value name="MESSAGE">
                <shadow type="text">
                    <field name="TEXT">${hmm}</field>
                </shadow>
            </value>
        </block>
        ${blockSeparator}
        `}
        ${isStage ? `
            <block type="looks_switchbackdropto">
                <value name="BACKDROP">
                    <shadow type="looks_backdrops">
                        <field name="BACKDROP">${backdropName}</field>
                    </shadow>
                </value>
            </block>
            <block type="looks_switchbackdroptoandwait">
                <value name="BACKDROP">
                    <shadow type="looks_backdrops">
                        <field name="BACKDROP">${backdropName}</field>
                    </shadow>
                </value>
            </block>
            <block type="looks_nextbackdrop"/>
        ` : `
            <block id="${targetId}_switchcostumeto" type="looks_switchcostumeto">
                <value name="COSTUME">
                    <shadow type="looks_costume">
                        <field name="COSTUME">${costumeName}</field>
                    </shadow>
                </value>
            </block>
            <block type="looks_nextcostume"/>
            <block type="looks_switchbackdropto">
                <value name="BACKDROP">
                    <shadow type="looks_backdrops">
                        <field name="BACKDROP">${backdropName}</field>
                    </shadow>
                </value>
            </block>
            <block type="looks_nextbackdrop"/>
            ${blockSeparator}
            <block type="looks_changesizeby">
                <value name="CHANGE">
                    ${numberShadow(10)}
                </value>
            </block>
            <block type="looks_setsizeto">
                <value name="SIZE">
                    ${numberShadow(100)}
                </value>
            </block>
        `}
        ${blockSeparator}
        <block type="looks_changeeffectby">
            <value name="CHANGE">
                ${numberShadow(25)}
            </value>
        </block>
        <block type="looks_seteffectto">
            <value name="VALUE">
                ${numberShadow(0)}
            </value>
        </block>
        <block type="looks_cleargraphiceffects"/>
        ${blockSeparator}
        ${isStage ? '' : `
            ${nbBlocks ? `
            <block type="looks_setvisible"/>
            <block id="${targetId}_visible" type="looks_visible"/>
            ` : `
            <block type="looks_show"/>
            <block type="looks_hide"/>
            `}
            ${blockSeparator}
            <block type="looks_gotofrontback"/>
            <block type="looks_goforwardbackwardlayers">
                <value name="NUM">
                    <shadow type="math_integer">
                        <field name="NUM">1</field>
                    </shadow>
                </value>
            </block>
        `}
        ${isStage ? `
            <block id="backdropnumbername" type="looks_backdropnumbername"/>
        ` : `
            <block id="${targetId}_costumenumbername" type="looks_costumenumbername"/>
            <block id="backdropnumbername" type="looks_backdropnumbername"/>
            <block id="${targetId}_size" type="looks_size"/>
        `}
        ${categorySeparator}
    </category>
    `;
};

const sound = function (isInitialSetup, isStage, targetId, soundName, colors, nbBlocks = true) {
    return `
    <category name="%{BKY_CATEGORY_SOUND}" id="sound" colour="${colors.primary}" secondaryColour="${colors.tertiary}">
        <block id="${targetId}_sound_playuntildone" type="sound_playuntildone">
            <value name="SOUND_MENU">
                <shadow type="sound_sounds_menu">
                    <field name="SOUND_MENU">${soundName}</field>
                </shadow>
            </value>
        </block>
        <block id="${targetId}_sound_play" type="sound_play">
            <value name="SOUND_MENU">
                <shadow type="sound_sounds_menu">
                    <field name="SOUND_MENU">${soundName}</field>
                </shadow>
            </value>
        </block>
        <block type="sound_stopallsounds"/>
        ${blockSeparator}
        <block type="sound_changeeffectby">
            <value name="VALUE">
                ${numberShadow(10)}
            </value>
        </block>
        <block type="sound_seteffectto">
            <value name="VALUE">
                ${numberShadow(100)}
            </value>
        </block>
        <block type="sound_cleareffects"/>
        ${blockSeparator}
        <block type="sound_changevolumeby">
            <value name="VOLUME">
                ${numberShadow(-10)}
            </value>
        </block>
        <block type="sound_setvolumeto">
            <value name="VOLUME">
                <shadow type="math_slider">
                    <field name="NUM">100</field>
                </shadow>
            </value>
        </block>
        <block id="${targetId}_volume" type="sound_volume"/>
        ${categorySeparator}
    </category>
    `;
};

const assets = function (isInitialSetup, isStage, targetId, assetName, colors, nbBlocks = true) {
    return `
    <category name="%{BKY_CATEGORY_ASSETS}" id="assets" colour="${colors.primary}" secondaryColour="${colors.tertiary}">
        <block id="${targetId}_assets_file_as_type" type="assets_file_as_type">
            <value name="ASSET_MENU">
                <shadow type="assets_menu">
                    <field name="ASSET_MENU">${assetName}</field>
                </shadow>
            </value>
        </block>
        ${blockSeparator}
        <block type="assets_all">
            <value name="SPRITE">
                <shadow type="assets_sprite_menu"></shadow>
            </value>
        </block>
        <block id="${targetId}_assets_metadata" type="assets_metadata">
            <value name="ASSET_MENU">
                <shadow type="assets_menu">
                    <field name="ASSET_MENU">${assetName}</field>
                </shadow>
            </value>
        </block>
        <block id="${targetId}_assets_set" type="assets_set">
            <value name="ASSET_MENU">
                <shadow type="assets_menu">
                    <field name="ASSET_MENU">${assetName}</field>
                </shadow>
            </value>
            <value name="VALUE">
                <shadow type="text">
                    <field name="TEXT">Hello</field>
                </shadow>
            </value>
        </block>
        ${blockSeparator}
        <block id="${targetId}_assets_write" type="assets_write">
            <value name="VALUE">
                <shadow type="text">
                    <field name="TEXT">Hello</field>
                </shadow>
            </value>
            <value name="ASSET_MENU">
                <shadow type="assets_menu">
                    <field name="ASSET_MENU">${assetName}</field>
                </shadow>
            </value>
        </block>
    </category>
    `;
};

const events = function (isInitialSetup, isStage, targetId, colors, nbBlocks = true) {
    return `
    <category name="%{BKY_CATEGORY_EVENTS}" id="events" colour="${colors.primary}" secondaryColour="${colors.tertiary}">
        <block type="event_whenflagclicked"/>
        <block type="event_whenkeypressed">
        </block>
        ${isStage ? `
            <block type="event_whenstageclicked"/>
        ` : `
            <block type="event_whenthisspriteclicked"/>
        `}
        <block type="event_whenbackdropswitchesto">
        </block>
        ${blockSeparator}
        <block type="event_whengreaterthan">
            <value name="VALUE">
                ${numberShadow(10)}
            </value>
        </block>
        ${blockSeparator}
        <block type="event_whenbroadcastreceived">
        </block>
        <block type="event_broadcast">
            <value name="BROADCAST_INPUT">
                <shadow type="event_broadcast_menu"></shadow>
            </value>
        </block>
        <block type="event_broadcastandwait">
            <value name="BROADCAST_INPUT">
              <shadow type="event_broadcast_menu"></shadow>
            </value>
        </block>
        ${categorySeparator}
    </category>
    `;
};

const control = function (isInitialSetup, isStage, targetId, colors, nbBlocks = true) {
    return `
    <category
        name="%{BKY_CATEGORY_CONTROL}"
        id="control"
        colour="${colors.primary}"
        secondaryColour="${colors.tertiary}">
        <block type="control_wait">
            <value name="DURATION">
                <shadow type="math_positive_number">
                    <field name="NUM">1</field>
                </shadow>
            </value>
        </block>
        ${blockSeparator}
        <block type="control_repeat">
            <value name="TIMES">
                <shadow type="math_whole_number">
                    <field name="NUM">10</field>
                </shadow>
            </value>
        </block>
        ${nbBlocks ? `
        <block type="control_foreach_in_range">
            <value name="ITEM">
                <shadow type="control_foreach_in_range_item"></shadow>
            </value>
            <value name="FROM">
                ${numberShadow(1)}
            </value>
            <value name="TO">
                ${numberShadow(10)}
            </value>
        </block>
        ` : ''}
        <block id="forever" type="control_forever"/>
        ${blockSeparator}
        ${nbBlocks ? `
        <block type="control_if_extendable"/>
        <block type="control_if_else_extendable"/>
        <block type="control_switch"/>
        <block type="control_inline_if_else">
          <value name="THEN">
            <shadow type="text">
              <field name="TEXT">apple</field>
            </shadow>
          </value>
          <value name="ELSE">
            <shadow type="text">
              <field name="TEXT">banana</field>
            </shadow>
          </value>
        </block>
        ` : `
        <block type="control_if"/>
        <block type="control_if_else"/>
        `}
        ${blockSeparator}
        <block id="wait_until" type="control_wait_until"/>
        <block id="repeat_until" type="control_repeat_until"/>
        <block id="while" type="control_while"/>
        ${blockSeparator}
        <block type="control_stop"/>
        ${blockSeparator}
        ${isStage ? `
            <block type="control_create_clone_of">
                <value name="CLONE_OPTION">
                    <shadow type="control_create_clone_of_menu"/>
                </value>
            </block>
        ` : `
            <block type="control_start_as_clone"/>
            <block type="control_create_clone_of">
                <value name="CLONE_OPTION">
                    <shadow type="control_create_clone_of_menu"/>
                </value>
            </block>
            <block type="control_delete_this_clone"/>
        `}
        ${categorySeparator}
    </category>
    `;
};

const sensing = function (isInitialSetup, isStage, targetId, colors, nbBlocks = true) {
    const name = translate('SENSING_ASK_TEXT', 'What\'s your name?');
    // Note: the category's secondaryColour matches up with the blocks' tertiary color, both used for border color.
    return `
    <category
        name="%{BKY_CATEGORY_SENSING}"
        id="sensing"
        colour="${colors.primary}"
        secondaryColour="${colors.tertiary}">
        ${isStage ? '' : `
            <block type="sensing_touchingobject">
                <value name="TOUCHINGOBJECTMENU">
                    <shadow type="sensing_touchingobjectmenu"/>
                </value>
            </block>
            <block type="sensing_touchingcolor">
                <value name="COLOR">
                    <shadow type="colour_picker"/>
                </value>
            </block>
            <block type="sensing_coloristouchingcolor">
                <value name="COLOR">
                    <shadow type="colour_picker"/>
                </value>
                <value name="COLOR2">
                    <shadow type="colour_picker"/>
                </value>
            </block>
            <block type="sensing_distanceto">
                <value name="DISTANCETOMENU">
                    <shadow type="sensing_distancetomenu"/>
                </value>
            </block>
            ${blockSeparator}
        `}
        ${isInitialSetup ? '' : `
            <block id="askandwait" type="sensing_askandwait">
                <value name="QUESTION">
                    <shadow type="text">
                        <field name="TEXT">${name}</field>
                    </shadow>
                </value>
            </block>
        `}
        <block id="answer" type="sensing_answer"/>
        ${blockSeparator}
        <block type="sensing_keypressed">
            <value name="KEY_OPTION">
                <shadow type="sensing_keyoptions"/>
            </value>
        </block>
        <block type="sensing_mousedown"/>
        <block type="sensing_mousex"/>
        <block type="sensing_mousey"/>
        ${isStage ? '' : `
            ${blockSeparator}
            ${nbBlocks ?
        `
        <block type="sensing_setdraggable" id="sensing_setdraggable"/>
        <block type="sensing_getdraggable" id="sensing_getdraggable"/>
        ` :
        '<block type="sensing_setdragmode" id="sensing_setdragmode"/>'}
            ${blockSeparator}
        `}
        ${blockSeparator}
        <block id="loudness" type="sensing_loudness"/>
        ${blockSeparator}
        <block id="timer" type="sensing_timer"/>
        <block type="sensing_resettimer"/>
        ${blockSeparator}
        <block id="of" type="sensing_of">
            <value name="OBJECT">
                <shadow id="sensing_of_object_menu" type="sensing_of_object_menu"/>
            </value>
        </block>
        ${blockSeparator}
        <block id="current" type="sensing_current"/>
        <block type="sensing_dayssince2000"/>
        ${blockSeparator}
        <block id="online" type="sensing_online"/>
        <block type="sensing_username"/>
        ${categorySeparator}
    </category>
    `;
};

const operators = function (isInitialSetup, isStage, targetId, colors, nbBlocks = true) {
    const apple = translate('OPERATORS_JOIN_APPLE', 'apple');
    const banana = translate('OPERATORS_JOIN_BANANA', 'banana');
    const letter = translate('OPERATORS_LETTEROF_APPLE', 'a');
    // Note: the category's secondaryColour matches up with the blocks' tertiary color, both used for border color.
    return `
    <category
        name="%{BKY_CATEGORY_OPERATORS}"
        id="operators"
        colour="${colors.primary}"
        secondaryColour="${colors.tertiary}">
        ${nbBlocks ? `<block type="operator_add_extendable" />
        <block type="operator_subtract_extendable" />
        <block type="operator_multiply_extendable" />
        <block type="operator_divide_extendable" />
        <block type="operator_power" />` : `<block type="operator_add">
            <value name="NUM1">
                ${numberShadow()}
            </value>
            <value name="NUM2">
                ${numberShadow()}
            </value>
        </block>
        <block type="operator_subtract">
            <value name="NUM1">
                ${numberShadow()}
            </value>
            <value name="NUM2">
                ${numberShadow()}
            </value>
        </block>
        <block type="operator_multiply">
            <value name="NUM1">
                ${numberShadow()}
            </value>
            <value name="NUM2">
                ${numberShadow()}
            </value>
        </block>
        <block type="operator_divide">
            <value name="NUM1">
                ${numberShadow()}
            </value>
            <value name="NUM2">
                ${numberShadow()}
            </value>
        </block>`}
        ${blockSeparator}
        <block type="operator_random">
            <value name="FROM">
                ${numberShadow(1)}
            </value>
            <value name="TO">
                ${numberShadow(10)}
            </value>
        </block>
        ${blockSeparator}
        ${nbBlocks ? `
        <block type="operator_lt_extendable"/>
        <block type="operator_lte"/>
        <block type="operator_equals_extendable"/>
        <block type="operator_gt_extendable"/>
        <block type="operator_gte"/>
        ${blockSeparator}
        <block type="operator_and_extendable"/>
        <block type="operator_or_extendable"/>
        ` : `
        <block type="operator_lt">
            <value name="OPERAND1">
                ${textShadow()}
            </value>
            <value name="OPERAND2">
                ${textShadow(50)}
            </value>
        </block>
        <block type="operator_gt">
            <value name="OPERAND1">
                ${textShadow()}
            </value>
            <value name="OPERAND2">
                ${textShadow(50)}
            </value>
        </block>
        <block type="operator_equals">
            <value name="OPERAND1">
                ${textShadow()}
            </value>
            <value name="OPERAND2">
                ${textShadow(50)}
            </value>
        </block>
        ${blockSeparator}
        <block type="operator_and"/>
        <block type="operator_or"/>
        `}
        ${nbBlocks ? `<block type="operator_xor_extendable"/>` : ''}
        <block type="operator_not"/>
        ${blockSeparator}
        ${isInitialSetup ? '' : `
            ${nbBlocks ? `
            <block type="operator_join_extendable">
                <field name="STRINGS">2</field>
                <value name="STRINGS_0_STRING">
                    ${textShadow(apple + " ")}
                </value>
                <value name="STRINGS_1_STRING">
                    ${textShadow(banana)}
                </value>
            </block>
            ` : `
            <block type="operator_join">
                <value name="STRING1">
                    <shadow type="text">
                        <field name="TEXT">${apple} </field>
                    </shadow>
                </value>
                <value name="STRING2">
                    <shadow type="text">
                        <field name="TEXT">${banana}</field>
                    </shadow>
                </value>
            </block>
            `}
            <block type="operator_letter_of">
                <value name="LETTER">
                    <shadow type="math_whole_number">
                        <field name="NUM">1</field>
                    </shadow>
                </value>
                <value name="STRING">
                    <shadow type="text">
                        <field name="TEXT">${apple}</field>
                    </shadow>
                </value>
            </block>
            ${nbBlocks ? `<block type="operator_letters_in">
                <value name="START">
                    <shadow type="math_whole_number">
                        <field name="NUM">1</field>
                    </shadow>
                </value>
                <value name="END">
                    <shadow type="math_whole_number">
                        <field name="NUM">2</field>
                    </shadow>
                </value>
                <value name="STRING">
                    <shadow type="text">
                        <field name="TEXT">${apple}</field>
                    </shadow>
                </value>
            </block>` : ""}
            <block type="operator_length">
                <value name="STRING">
                    <shadow type="text">
                        <field name="TEXT">${apple}</field>
                    </shadow>
                </value>
            </block>
            <block type="operator_contains" id="operator_contains">
              <value name="STRING1">
                <shadow type="text">
                  <field name="TEXT">${apple}</field>
                </shadow>
              </value>
              <value name="STRING2">
                <shadow type="text">
                  <field name="TEXT">${letter}</field>
                </shadow>
              </value>
            </block>
            ${nbBlocks ? `<block type="operator_constant_text"/>` : ''}
        `}
        ${blockSeparator}
        <block type="operator_mod">
            <value name="NUM1">
                ${numberShadow()}
            </value>
            <value name="NUM2">
                ${numberShadow()}
            </value>
        </block>
        <block type="operator_round">
            <value name="NUM">
                ${numberShadow()}
            </value>
        </block>
        <block type="operator_mathop">
            <value name="NUM">
                ${numberShadow()}
            </value>
        </block>
        ${nbBlocks ? `
        <block type="operator_constant"/>
        ${blockSeparator}
        <block type="operator_cast">
            <value name="VALUE">
                <shadow type="text">
                    <field name="TEXT"/>
                </shadow>
            </value>
        </block>
        <block type="operator_typeof">
            <value name="VALUE">
                <shadow type="text">
                    <field name="TEXT">${apple}</field>
                </shadow>
            </value>
        </block>
        ` : ''}
        ${categorySeparator}
    </category>
    `;
};

const variables = function (isInitialSetup, isStage, targetId, colors, nbBlocks = true) {
    return `
    <category
        name="%{BKY_CATEGORY_VARIABLES}"
        id="variables"
        colour="${colors.primary}"
        secondaryColour="${colors.tertiary}"
        custom="VARIABLE">
    </category>
    `;
};

const json = function (colors, nbBlocks = true) {
    const object = translate('JSON_OBJECT', '{"key":"value"}');
    const array = translate('JSON_ARRAY', '["foo","bar"]');
    const key = translate('JSON_KEY', 'key');
    const bar = translate('JSON_BAR', 'bar');
    const baz = translate('JSON_BAZ', 'baz');
    // Note: the category's secondaryColour matches up with the blocks' tertiary color, both used for border color.
    return `
    <category
        name="%{BKY_CATEGORY_JSON}"
        id="json"
        colour="${colors.primary}"
        secondaryColour="${colors.tertiary}">
        <block type="json_object">
        </block>
        <block type="json_get_properties">
        </block>
        <block type="json_value_of_key">
            <value name="KEY">
                <shadow type="text">
                    <field name="TEXT">${key}</field>
                </shadow>
            </value>
        </block>
        <block type="json_set_key">
            <value name="KEY">
                <shadow type="text">
                    <field name="TEXT">${key}</field>
                </shadow>
            </value>
            <value name="VALUE">
                <shadow type="text">
                    <field name="TEXT">${bar}</field>
                </shadow>
            </value>
        </block>
        <block type="json_delete_key">
            <value name="KEY">
                <shadow type="text">
                    <field name="TEXT">${key}</field>
                </shadow>
            </value>
        </block>
        <block type="json_merge_object">
        </block>
        <block type="json_has_key">
            <value name="KEY">
                <shadow type="text">
                    <field name="TEXT">${key}</field>
                </shadow>
            </value>
        </block>
        ${blockSeparator}
        <block type="json_array">
        </block>
        <block type="json_value_of_index">
            <value name="INDEX">
                <shadow type="json_indexmenu">
                    <field name="INDEX">0</field>
                </shadow>
            </value>
        </block>
        <block type="json_index_of_value">
            <value name="VALUE">
                <shadow type="text">
                    <field name="TEXT">${bar}</field>
                </shadow>
            </value>
        </block>
        <block type="json_array_length" id="json_array_length">
        </block>
        <block type="json_add_item"/>
        <block type="json_replace_index">
            <value name="INDEX">
                <shadow type="json_indexmenu">
                    <field name="INDEX">0</field>
                </shadow>
            </value>
            <value name="ITEM">
                <shadow type="text">
                    <field name="TEXT">${baz}</field>
                </shadow>
            </value>
        </block>
        <block type="json_delete_index">
            <value name="INDEX">
                <shadow type="json_indexmenu">
                    <field name="INDEX">0</field>
                </shadow>
            </value>
        </block>
        <block type="json_delete_all_occurrences">
            <value name="ITEM">
                <shadow type="text">
                    <field name="TEXT">${bar}</field>
                </shadow>
            </value>
        </block>
        <block type="json_slice_array" id="json_slice_array">
            <value name="START">
                <shadow type="json_indexmenu">
                    <field name="INDEX">1</field>
                </shadow>
            </value>
            <value name="END">
                <shadow type="json_indexmenu">
                    <field name="INDEX">2</field>
                </shadow>
            </value>
        </block>
        <block type="json_has_item">
            <value name="ITEM">
                <shadow type="text">
                    <field name="TEXT">${bar}</field>
                </shadow>
            </value>
        </block>
        ${blockSeparator}
        <block type="json_merge_array">
        </block>
        <block type="json_reverse_array">
        </block>
        <block type="json_split">
            <value name="INPUT">
                <shadow type="text">
                    <field name="TEXT">a,b,c</field>
                </shadow>
            </value>
            <value name="DELIMITER">
                <shadow type="text">
                    <field name="TEXT">,</field>
                </shadow>
            </value>
        </block>
        <block type="json_map">
            <value name="VALUE">
                <shadow type="json_map_value">
                </shadow>
            </value>
            <value name="INDEX">
                <shadow type="json_map_index">
                </shadow>
            </value>
            <value name="METHOD">
                ${textShadow(baz)}
            </value>
        </block>
        <block type="json_filter">
            <value name="VALUE">
                <shadow type="json_filter_value">
                </shadow>
            </value>
            <value name="INDEX">
                <shadow type="json_filter_index">
                </shadow>
            </value>
            <value name="METHOD">
            </value>
        </block>
        <block type="json_sort">
            <value name="A">
                <shadow type="json_sort_a">
                </shadow>
            </value>
            <value name="B">
                <shadow type="json_sort_b">
                </shadow>
            </value>
            <value name="METHOD">
              ${numberShadow(0)}
            </value>
        </block>
        <block type="json_foreach">
          <value name="VALUE">
            <shadow type="json_foreach_value">
            </shadow>
          </value>
          <value name="INDEX">
            <shadow type="json_foreach_index">
            </shadow>
          </value>
        </block>
        ${categorySeparator}
    </category>
    `;
};

const myBlocks = function (isInitialSetup, isStage, targetId, colors) {
    // Note: the category's secondaryColour matches up with the blocks' tertiary color, both used for border color.
    return `
    <category
        name="%{BKY_CATEGORY_MYBLOCKS}"
        id="myBlocks"
        colour="${colors.primary}"
        secondaryColour="${colors.tertiary}"
        custom="PROCEDURE">
    </category>
    `;
};

// eslint-disable-next-line max-len
const nbBlocksColours = `colourmutprimary="#ff5726" colourmutsecondary="#f34b1a" colourmuttertiary="#e63e0d" colourmutquaternary="#e63e0d"`;
// eslint-disable-next-line max-len
const extraNitroBoltBlocks = `
<block type="argument_reporter_boolean"><field name="VALUE">is compiled?</field><mutation ${nbBlocksColours}></mutation></block>
<block type="argument_reporter_boolean"><field name="VALUE">is NitroBolt?</field><mutation ${nbBlocksColours}></mutation></block>
`;
/* eslint-enable no-unused-vars */

const xmlOpen = '<xml style="display: none">';
const xmlClose = '</xml>';

/**
 * @param {?VirtualMachine} vm - Virtual machine instance.
 * @param {!boolean} isInitialSetup - Whether the toolbox is for initial setup. If the mode is "initial setup",
 * blocks with localized default parameters (e.g. ask and wait) should not be loaded. (LLK/scratch-gui#5445)
 * @param {?boolean} isStage - Whether the toolbox is for a stage-type target. This is always set to true
 * when isInitialSetup is true.
 * @param {?string} targetId - The current editing target
 * @param {?Array.<object>} categoriesXML - optional array of `{id,xml}` for categories. This can include both core
 * and other extensions: core extensions will be placed in the normal Scratch order; others will go at the bottom.
 * @property {string} id - the extension / category ID.
 * @property {string} xml - the `<category>...</category>` XML for this extension / category.
 * @param {?string} costumeName - The name of the default selected costume dropdown.
 * @param {?string} backdropName - The name of the default selected backdrop dropdown.
 * @param {?string} soundName -  The name of the default selected sound dropdown.
 * @param {?string} assetName - The name of the default selected asset dropdown.
 * @param {?object} colors - The colors for the theme.
 * @param {?Array.<object>} hiddenCategories - optional array of category IDs to hide.
 * @param {?boolean} nbBlocks - Whether to keep NitroBolt only blocks in categories.
 * @returns {string} - a ScratchBlocks-style XML document for the contents of the toolbox.
 */
const makeToolboxXML = function (vm, isInitialSetup, isStage = true, targetId, categoriesXML = [],
    costumeName = '', backdropName = '', soundName = '', assetName = '', colors = defaultBlockColors,
    hiddenCategories = [], nbBlocks = true) {
    isStage = isInitialSetup || isStage;
    const gap = [categorySeparator];

    costumeName = xmlEscape(costumeName);
    backdropName = xmlEscape(backdropName);
    soundName = xmlEscape(soundName);
    assetName = xmlEscape(assetName);

    categoriesXML = categoriesXML.slice();
    const moveCategory = categoryId => {
        const index = categoriesXML.findIndex(categoryInfo => categoryInfo.id === categoryId);
        if (index >= 0) {
            // remove the category from categoriesXML and return its XML
            const [categoryInfo] = categoriesXML.splice(index, 1);
            return categoryInfo.xml;
        }
        // return `undefined`
    };
    const motionXML = moveCategory('motion') || motion(isInitialSetup, isStage, targetId, colors.motion, nbBlocks);
    const looksXML = moveCategory('looks') ||
        looks(isInitialSetup, isStage, targetId, costumeName, backdropName, colors.looks, nbBlocks);
    const soundXML = moveCategory('sound') || sound(isInitialSetup, isStage, targetId, soundName, colors.sounds, nbBlocks);
    const assetsXML = moveCategory('assets') || assets(isInitialSetup, isStage, targetId, assetName, colors.assets, nbBlocks);
    const eventsXML = moveCategory('event') || events(isInitialSetup, isStage, targetId, colors.event, nbBlocks);
    const controlXML = moveCategory('control') || control(isInitialSetup, isStage, targetId, colors.control, nbBlocks);
    const sensingXML = moveCategory('sensing') || sensing(isInitialSetup, isStage, targetId, colors.sensing, nbBlocks);
    const operatorsXML = moveCategory('operators') || operators(isInitialSetup, isStage, targetId, colors.operators, nbBlocks);
    const variablesXML = moveCategory('data') || variables(isInitialSetup, isStage, targetId, colors.data, nbBlocks);
    const jsonXML = moveCategory('json') || json(colors.json, nbBlocks);
    const myBlocksXML = moveCategory('procedures') || myBlocks(isInitialSetup, isStage, targetId, colors.more, nbBlocks);

    let nitroboltXML = moveCategory('tw'); // legacy id
    if (nitroboltXML && !nitroboltXML.includes(extraNitroBoltBlocks)) {
        nitroboltXML = nitroboltXML.replace('<block', `${extraNitroBoltBlocks}<block`);
    }

    const categoryEntries = [
        ['motion', motionXML],
        ['looks', looksXML],
        ['sound', soundXML],
        ['assets', assetsXML],
        ['event', eventsXML],
        ['control', controlXML],
        ['sensing', sensingXML],
        ['operators', operatorsXML],
        ['data', variablesXML],
        ['json', jsonXML],
        ['procedures', myBlocksXML]
    ].filter(([id]) => !hiddenCategories.includes(id) && (id !== 'json' || nbBlocks) && (id !== 'assets' || nbBlocks));

    const visibleXMLs = categoryEntries.map(([, xml]) => xml);

    const everything = [
        xmlOpen,
        ...visibleXMLs.flatMap((xml, i) => (
            i < visibleXMLs.length - 1 ? [xml, gap] : [xml]
        ))
    ];

    if (nitroboltXML) {
        everything.push(gap, nitroboltXML);
    }

    for (const extensionCategory of categoriesXML) {
        everything.push(gap, extensionCategory.xml);
    }

    everything.push(xmlClose);
    if (vm) {
        vm.emit(
            'MAKE_TOOLBOX_XML', makeToolboxXML.exports, everything,
            isInitialSetup, isStage, targetId, categoriesXML,
            costumeName, backdropName, soundName, assetName, colors
        );
    }
    return everything.join('\n');
};
makeToolboxXML.exports = {
    make: (...args) => makeToolboxXML(...args),
    translate,
    xmlEscape,

    categorySeparator,
    blockSeparator,
    xmlOpen,
    xmlClose,
    nbBlocksColours,
    extraNitroBoltBlocks,

    motion,
    looks,
    sound,
    assets,
    events,
    control,
    sensing,
    operators,
    variables,
    json,
    myBlocks
};

export default makeToolboxXML;
