Pod::Spec.new do |s|
  s.name           = 'KickThatScreenTime'
  s.version        = '1.0.0'
  s.summary        = 'Screen Time blocking for KickThat'
  s.description    = 'FamilyControls, ManagedSettings and DeviceActivity for the Block tab.'
  s.license        = 'UNLICENSED'
  s.author         = 'KickThat'
  s.homepage       = 'https://kickthat.app'
  s.platforms      = { :ios => '17.0' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.frameworks = 'FamilyControls', 'ManagedSettings', 'DeviceActivity', 'SwiftUI', 'WidgetKit', 'ActivityKit', 'WatchConnectivity'

  s.source_files = "**/*.{h,m,swift}"
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }
end
