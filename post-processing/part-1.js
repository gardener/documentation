import { promises as fs } from "fs";
import path from "path";
import { stringify } from './lib/frontmatter.js';
import { splitLeadingBanner } from './lib/banner.js';
import { record } from './lib/ledger.js';


// Base path configuration - can be overridden by command line argument
const BASE_PATH = './hugo/content/';
const IGNORE_DIRS = ['node_modules', '.git', 'dist', 'build', 'images', 'assets', 'content', 'logo'];

await main();

// Main function
async function main() {
    try {
        if (process.argv.includes('--add-h1-title') || process.argv.includes('-m')) {
            await addH1ToMarkdownFiles(BASE_PATH);
        }

        if (process.argv.includes('--fix-network-doc')) {
            await fixNetworkProblemDetectorDoc();
        }

        if (!process.argv.includes('--add-h1-title') &&
            !process.argv.includes('-m') &&
            !process.argv.includes('--fix-network-doc')) {
            // If no specific action is specified, show usage
            console.log('Available commands:');
            console.log('--add-h1-title, -m       : Add H1 headings to markdown files');
            console.log('--fix-network-doc        : Patch the network-problem-detector table row');
            console.log(`\nExample: node post-processing/part-1.js --add-h1-title --fix-network-doc`);
        }
    } catch (err) {
        console.error('Error:', err);
    }
}

async function addH1ToMarkdownFiles(basePath){
    async function findMarkdownFiles(directory) {
        let foundFiles = [];

        try {
            const files = await fs.readdir(directory);

            for (const file of files) {
                const fullPath = path.join(directory, file);

                try {
                    const stats = await fs.stat(fullPath);

                    if (stats.isDirectory()) {
                        // Skip ignored directories
                        if (IGNORE_DIRS.includes(file)) {
                            continue;
                        }
                        // Recursively search subdirectories
                        const nestedFiles = await findMarkdownFiles(fullPath);
                        foundFiles = foundFiles.concat(nestedFiles);
                    } else if (stats.isFile() && file.endsWith('.md')) {
                        // Skip index.md and _index.md files, except _index.md files in community directory
                        if (file === 'index.md' || (file === '_index.md' && !fullPath.includes('/community/'))) {
                            continue;
                        }
                        foundFiles.push(fullPath);
                    }
                } catch (err) {
                    console.error(`Error accessing ${fullPath}: ${err.message}`);
                }
            }
        } catch (err) {
            console.error(`Error reading directory ${directory}: ${err.message}`);
        }

        return foundFiles;
    }

    async function processMarkdownFile(filePath) {
        try {
            const content = await fs.readFile(filePath, 'utf-8');

            // Check if file has frontmatter
            if (!content.startsWith('---')) {
                return {
                    file: filePath,
                    modified: false,
                    reason: 'No frontmatter found'
                };
            }

            // Find the end of frontmatter
            const frontmatterEndIndex = content.indexOf('---', 3);
            if (frontmatterEndIndex === -1) {
                return {
                    file: filePath,
                    modified: false,
                    reason: 'Invalid frontmatter format'
                };
            }

            const frontmatter = content.substring(0, frontmatterEndIndex + 3);
            const afterFrontmatter = content.substring(frontmatterEndIndex + 3).trimStart();

            // The banner is a pure comment block and must not disturb the H1
            // analysis. Split it off, work on the rest, prepend it again later.
            const { banner, rest } = splitLeadingBanner(afterFrontmatter);
            const bannerPrefix = banner ? `${banner}\n\n` : '';
            let contentAfterFrontmatter = rest;

            // Extract title from frontmatter - be more specific to avoid matching other fields
            const titleMatch = frontmatter.match(/^title:\s*["']?(.*?)["']?\s*$/m);
            const title = titleMatch ? titleMatch[1].trim() : null;

            if (!title) {
                return {
                    file: filePath,
                    modified: false,
                    reason: 'No title in frontmatter'
                };
            }

            // Check if content already starts with an h1 heading (after any whitespace)
            if (contentAfterFrontmatter.match(/^\s*#\s+.+/)) {
                return {
                    file: filePath,
                    modified: false,
                    reason: 'Already has H1 heading'
                };
            }

            // Check if there's an H2 heading that matches the frontmatter title
            // Look for H2 at the beginning of content (after any whitespace/newlines)
            const h2Match = contentAfterFrontmatter.match(/^(\s*)(##\s+)(.+?)(\r?\n|$)/);
            if (h2Match && h2Match[3].trim() === title.trim()) {
                // Replace the H2 with H1, preserving the content structure
                const afterH2Title = contentAfterFrontmatter.substring(h2Match.index + h2Match[0].length);
                const newContent = `${frontmatter}\n\n${bannerPrefix}# ${title}\n${afterH2Title}`;
                await fs.writeFile(filePath, newContent, 'utf-8');
                record('addH1ToMarkdownFiles', filePath, 'H2 promoted to H1');
                return {
                    file: filePath,
                    modified: true,
                    addedTitle: title,
                    action: 'H2 promoted to H1'
                };
            }

            // If no H1 heading and title exists in frontmatter, add H1
            const newContent = `${frontmatter}\n\n${bannerPrefix}# ${title}\n\n${contentAfterFrontmatter}`;
            await fs.writeFile(filePath, newContent, 'utf-8');
            record('addH1ToMarkdownFiles', filePath, 'H1 added');
            return {
                file: filePath,
                modified: true,
                addedTitle: title,
                action: 'H1 added'
            };
        } catch (err) {
            console.error(`Error processing ${filePath}: ${err.message}`);
            return {
                file: filePath,
                modified: false,
                reason: err.message
            };
        }
    }

    console.log(`Searching for markdown files in: ${basePath}`);
    const markdownFiles = await findMarkdownFiles(basePath);
    console.log(`\nFound ${markdownFiles.length} markdown files`);

    if (markdownFiles.length > 0) {
        console.log('\nProcessing markdown files...');
        const results = [];

        for (const file of markdownFiles) {
            const result = await processMarkdownFile(file);
            results.push(result);

            if (result.modified) {
                console.log(`- ${result.action}: ${path.basename(file)} (Title: "${result.addedTitle}")`);
            }
        }

        const modifiedCount = results.filter(r => r.modified).length;
        console.log(`\nSummary: Added H1 headings to ${modifiedCount} of ${markdownFiles.length} files.`);
    }
}

async function fixNetworkProblemDetectorDoc() {
    const filePath = 'hugo/content/docs/other-components/network-problem-detector/_index.md';
    
    try {
        let content = await fs.readFile(filePath, 'utf-8');

        const lineToDelete = `| The job IDs of the default configuration on the host (=node) network are using the naming convention \`<jobtype-shortcut>-n[2<destination>][-(int | ext | ipv6)]\`. |`;
        const lineToAdd = `The job IDs of the default configuration on the host (=node) network are using the naming convention \`<jobtype-shortcut>-n[2<destination>][-(int | ext | ipv6)]\`.`;

        if (content.includes(lineToDelete)) {
            // Replace the line with a newline followed by the new line
            content = content.replace(lineToDelete, `\n${lineToAdd}`);
            await fs.writeFile(filePath, content, 'utf-8');
            record('fixNetworkProblemDetectorDoc', filePath, 'replaced table row with plain text line');
            console.log(`Successfully updated ${filePath}`);
            console.log(`- Deleted table row and added new line`);
            return {
                file: filePath,
                modified: true,
                action: 'Replaced table row with plain text line'
            };
        } else {
            console.log(`Line to delete not found in ${filePath}. No changes made.`);
            record('fixNetworkProblemDetectorDoc', filePath, 'not-found');
            return {
                file: filePath,
                modified: false,
                reason: 'Target line not found'
            };
        }
    } catch (err) {
        console.error(`Error processing ${filePath}: ${err.message}`);
        // The target file missing entirely also means the patch is obsolete.
        if (err.code === 'ENOENT') record('fixNetworkProblemDetectorDoc', filePath, 'not-found');
        return {
            file: filePath,
            modified: false,
            reason: err.message
        };
    }
}
