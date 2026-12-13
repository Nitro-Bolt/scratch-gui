const shuffle = list => {
    for (let i = list.length - 1; i > 0; i--) {
        const random = Math.floor(Math.random() * (i + 1));
        const tmp = list[i];
        list[i] = list[random];
        list[random] = tmp;
    }
    return list;
};

const fromHardcoded = ({github, userID = '0', username}) => {
    let image = `https://trampoline.turbowarp.org/avatars/${userID}`;
    if (github) {
        image = userID === '0' ? `https://github.com/${username}.png` : `https://avatars.githubusercontent.com/u/${userID}`;
    }
    const result = {
        image,
        text: username
    };
    if (username && (github || userID !== '0')) {
        result.href = github ? `https://github.com/${username}/` : `https://scratch.mit.edu/users/${username}/`;
    }
    return result;
};

// The lists below are in no particular order.

const team = [
    {
        userID: '41219524',
        username: 'CubesterYT'
    },
    {
        userID: '64691048',
        username: 'CST1229'
    },
    {
        userId: '146147126',
        username: 'thecolorbluu',
        github: true
    },
    {
        userID: '171042544',
        username: 'LordCat0',
        github: true
    },
    {
        userID: '111385835',
        username: 'ddededodediamante',
        github: true
    },
    {
        userID: '54392956',
        username: 'fath11'
    },
    {
        userID: '55189061',
        username: 'insanetaco2000'
    },
    {
        userID: '129226914',
        username: 'rayneissleepy',
        github: true
    }
].map(fromHardcoded);

const nbContributors = [
    {
        userID: '60627927',
        username: 'jwklongYT'
    },
    {
        userID: '70826668',
        username: 'autofirejm'
    },
    {
        userId: '89888985',
        username: 'NishiOwO',
        github: true
    },
    {
        userId: '225273460',
        username: 'Snorfield',
        github: true
    }
].map(fromHardcoded);

const translators = [
    {
        userID: '138703180',
        username: 'ddededodediamante'
    },
    {
        userID: '136530550',
        username: 'vuie68'
    },
    {
        userId: '113806118',
        username: 'tallypaws',
        github: true,
    },
    {
        userId: '79430721',
        username: 'Aness6040',
        github: true
    },
    {
        userId: '105373666',
        username: 'rttyg46305Unj',
        github: true
    },
    {
        username: 'IFirstTeaLover',
        github: true
    },
    {
        userId: '315653474',
        username: 'lemonlemonadelime',
        github: true
    },
    {
        userId: '167682424',
        username: 'MTUnixic',
        github: true
    },
    {
        userId: '89888985',
        username: 'NishiOwO',
        github: true
    }
].map(fromHardcoded);

const contributors = [
    {
        userID: '41219524',
        username: 'CubesterYT'
    },
    {
        userID: '64691048',
        username: 'CST1229'
    },
    {
        userID: '128887584',
        username: 'FurryR'
    },
    {
        userID: '17340565',
        username: 'GarboMuffin'
    },
    {
        userID: '12498592',
        username: 'LilyMakesThings'
    },
    {
        userID: '105362329',
        username: 'TrueFantom'
    },
    {
        userID: '9636514',
        username: 'Tacodiva7729'
    },
    {
        userID: '141930175',
        username: 'SimonShiki'
    },
    {
        userID: '34824813',
        username: 'Geotale'
    },
    {
        username: 'Wowfunhappy'
    }
].map(fromHardcoded);

const addonDevelopers = [
    {
        userID: '34018398',
        username: 'Jeffalo'
    },
    {
        userID: '64184234',
        username: 'ErrorGamer2000'
    },
    {
        userID: '41616512',
        username: 'pufferfish101007'
    },
    {
        userID: '61409215',
        username: 'TheColaber'
    },
    {
        userID: '1882674',
        username: 'griffpatch'
    },
    {
        userID: '10817178',
        username: 'apple502j'
    },
    {
        userID: '16947341',
        username: '--Explosion--'
    },
    {
        userID: '14880401',
        username: 'Sheep_maker'
    },
    {
        userID: '9981676',
        username: 'NitroCipher'
    },
    {
        userID: '2561680',
        username: 'lisa_wolfgang'
    },
    {
        userID: '60000111',
        username: 'GDUcrash'
    },
    {
        userID: '4648559',
        username: 'World_Languages'
    },
    {
        userID: '17340565',
        username: 'GarboMuffin'
    },
    {
        userID: '5354974',
        username: 'Chrome_Cat'
    },
    {
        userID: '34455896',
        username: 'summerscar'
    },
    {
        userID: '55742784',
        username: 'RedGuy7'
    },
    {
        userID: '9636514',
        username: 'Tacodiva7729'
    },
    {
        userID: '14792872',
        username: '_nix'
    },
    {
        userID: '30323614',
        username: 'BarelySmooth'
    },
    {
        userID: '64691048',
        username: 'CST1229'
    },
    {
        username: 'DNin01'
    },
    {
        userID: '16426047',
        username: 'Maximouse'
    },
    {
        username: 'retronbv'
    },
    {
        username: 'GrahamSH'
    },
    {
        userID: '22529928',
        username: 'simiagain'
    },
    {
        username: 'Secret-chest'
    },
    {
        userID: '11677378',
        username: 'Mr_MPH'
    },
    {
        username: 'TheKodeToad'
    }
].map(fromHardcoded);

// generated by TurboWarp/extensions/scripts/get-credits-for-gui.js
const extensionDevelopers = [
    {
        username: '-SIPC-'
    },
    {
        username: '0832'
    },
    {
        userID: '17235330',
        username: 'aleb2005'
    },
    {
        userID: '129742989',
        username: 'BludIsAnLemon'
    },
    {
        username: 'BlueDome77'
    },
    {
        username: 'clay-rip'
    },
    {
        userID: '37070511',
        username: 'cs2627883'
    },
    {
        userID: '64691048',
        username: 'CST1229'
    },
    {
        userID: '41219524',
        username: 'CubesterYT'
    },
    {
        userID: '33988895',
        username: 'D-ScratchNinja'
    },
    {
        userID: '20632822',
        username: 'dogeiscut'
    },
    {
        username: 'DT'
    },
    {
        userID: '54392956',
        username: 'Fath11'
    },
    {
        userID: '1882674',
        username: 'griffpatch'
    },
    {
        userID: '41876695',
        username: 'JeremyGamer13'
    },
    {
        userID: '12498592',
        username: 'LilyMakesThings'
    },
    {
        userID: '29571977',
        username: 'man-o-valor'
    },
    {
        username: 'MikeDEV'
    },
    {
        userID: '74246431',
        username: '0znzw'
    },
    {
        userID: '62325737',
        username: 'mybearworld'
    },
    {
        userID: '62950341',
        username: 'NamelessCat'
    },
    {
        username: 'NishiOwO'
    },
    {
        username: 'NOname-awa'
    },
    {
        userID: '26959223',
        username: 'pinksheep2917'
    },
    {
        username: 'Pen-Group'
    },
    {
        username: 'pumpkinhasapatch'
    },
    {
        userID: '126715567',
        username: 'PwLDev'
    },
    {
        userID: '139929771',
        username: 'qxsck'
    },
    {
        userID: '29118689',
        username: 'RedMan13'
    },
    {
        userID: '80038021',
        username: 'RixTheTyrunt'
    },
    {
        userID: '45777723',
        username: 'DemonX5'
    },
    {
        userID: '14880401',
        username: 'Sheep_maker'
    },
    {
        userID: '103496265',
        username: 'shreder95ua'
    },
    {
        userID: '72467731',
        username: 'Skyhigh173'
    },
    {
        userID: '52066199',
        username: 'softed'
    },
    {
        userID: '166646203',
        username: 'Staevski_G'
    },
    {
        username: 'TheShovel'
    },
    {
        userID: '105362329',
        username: 'TrueFantom'
    },
    {
        userID: '19133274',
        username: 'Vadik1'
    },
    {
        username: 'veggiecan0419'
    },
    {
        userID: '82486672',
        username: 'lolecksdeehaha'
    },
    {
        userID: '3318598',
        username: 'plant2014'
    },
    {
        userID: '128778351',
        username: 'XmerOriginals'
    },
    {
        username: 'ZXMushroom63'
    }
].map(fromHardcoded);

const docs = [
    {
        userID: '12498592',
        username: 'LilyMakesThings'
    },
    {
        username: 'DNin01'
    },
    {
        username: 'Samq64'
    },
    {
        username: '61080GBA'
    },
    {
        username: 'adazem009'
    },
    {
        username: 'sajtosteszta32'
    },
    {
        username: 'yoyomonem'
    },
    {
        userID: '55742784',
        username: 'RedGuy7'
    },
    {
        username: '28klotlucas2'
    },
    {
        username: 'PPPDUD'
    },
    {
        username: 'BackThePortal'
    },
    {
        username: 'Naleksuh'
    }
].map(fromHardcoded);

export default {
    team: shuffle(team),
    nbContributors: shuffle(nbContributors),
    translators: shuffle(translators),
    contributors: shuffle(contributors),
    addonDevelopers: shuffle(addonDevelopers),
    extensionDevelopers: shuffle(extensionDevelopers),
    docs: shuffle(docs)
};
