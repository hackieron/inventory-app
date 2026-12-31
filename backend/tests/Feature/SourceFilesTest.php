<?php

namespace Tests\Feature;

use Tests\TestCase;

class SourceFilesTest extends TestCase
{
    /**
     * Anything before "<?php" is sent in front of every response, which JSON survives and a photo does not.
     */
    public function test_no_loaded_source_file_prints_before_its_php_tag(): void
    {
        foreach (['app', 'bootstrap', 'config', 'routes'] as $folder) {
            $files = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator(base_path($folder), \FilesystemIterator::SKIP_DOTS));

            foreach ($files as $file) {
                if ($file->getExtension() === 'php' && $file->getSize() > 0) {
                    $this->assertStringStartsWith('<?php', file_get_contents($file->getPathname()), $file->getPathname());
                }
            }
        }
    }
}
