const fs = require('fs');
const path = require('path');

const dirs = ['Wedding', 'Portraits', 'Branding'];
const htmlFiles = ['index.html', 'wedding.html', 'portrait.html', 'branding.html'];
const cssFiles = ['styles.css'];

function getCleanName(oldName) {
    let ext = path.extname(oldName);
    let base = path.basename(oldName, ext);
    let newNameBase = base.replace(/[^a-zA-Z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').toLowerCase();
    if (newNameBase === '') newNameBase = 'image';
    return newNameBase + ext.toLowerCase();
}

function updateFile(filePath) {
    filePath = path.join(__dirname, filePath);
    if (!fs.existsSync(filePath)) return;
    let content = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    // Match assets/Category/filename.ext
    const regex = /assets\/(Wedding|Portraits|Branding)\/([^"'?#\s>]+(?:(?: |%20|#)[^"'?#\s>]+)*)/g;

    content = content.replace(regex, (match, category, oldFilename) => {
        // Skip css/js or non-image assets
        if (oldFilename.endsWith('.css') || oldFilename.endsWith('.js')) return match;

        // Ensure we don't accidentally parse URL fragments
        oldFilename = oldFilename.split('#')[0]; // shouldn't be matched by regex properly if it has quotes but just in case

        // Let's decode URI component just in case
        try {
            oldFilename = decodeURIComponent(oldFilename);
        } catch (e) { }

        let cleanName = getCleanName(oldFilename);
        let absPath = path.join(__dirname, 'assets', category, cleanName);

        if (!fs.existsSync(absPath)) {
            let counter = 1;
            while (true) {
                let testName = cleanName.replace(path.extname(cleanName), `-${counter}${path.extname(cleanName)}`);
                if (fs.existsSync(path.join(__dirname, 'assets', category, testName))) {
                    cleanName = testName;
                    break;
                }
                counter++;
                if (counter > 20) {
                    console.log(`Could not find renamed file for: ${oldFilename} (expected ${cleanName})`);
                    break;
                }
            }
        }

        let newRelPath = `assets/${category}/${cleanName}`;
        if (match !== newRelPath) {
            console.log(`Replace in ${filePath}: ${match} -> ${newRelPath}`);
            changed = true;
        }
        return newRelPath;
    });

    if (changed) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Saved ${filePath}`);
    }
}

htmlFiles.forEach(updateFile);
cssFiles.forEach(updateFile);
