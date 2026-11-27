<?php

return [
    'labels' => [
        'SysAppVersions'  => 'App Versions',
        'sys-app-versions' => 'App Versions',
        'app-versions'    => 'App Versions',
    ],
    'fields' => [
        'id'                => 'ID',
        'app_key'           => 'App',
        'version'           => 'Version (text)',
        'version_code'      => 'Version (numeric)',
        'description'       => 'Release Notes',
        'wgt'               => 'WGT Hot Update Package',
        'apk'               => 'Android Package',
        'ios_store_url'     => 'App Store URL',
        'harmony_store_url' => 'Harmony AppGallery URL',
        'force_update'      => 'Force Update',
        'is_show'           => 'Status',
        'created_at'        => 'Created At',
        'updated_at'        => 'Updated At',
    ],
    'enums' => [
        'force_update' => [0 => 'No', 1 => 'Yes'],
        'is_show'      => [0 => 'Hidden', 1 => 'Visible'],
    ],
];
