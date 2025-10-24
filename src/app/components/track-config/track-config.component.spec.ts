import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TrackConfigComponent } from './track-config.component';
import { FileImportExportService } from '../../services/file-import-export.service';
import { Router } from '@angular/router';

// Mocks para las dependencias
const mockFileService = {
  exportToFile: jasmine.createSpy('exportToFile'),
  importFromFile: jasmine.createSpy('importFromFile').and.returnValue(Promise.resolve({}))
};

const mockRouter = {
  navigate: jasmine.createSpy('navigate')
};

describe('TrackConfigComponent', () => {
  let component: TrackConfigComponent;
  let fixture: ComponentFixture<TrackConfigComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrackConfigComponent],
      providers: [
        { provide: FileImportExportService, useValue: mockFileService },
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TrackConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });



  it('should create', () => {
    expect(component).toBeTruthy();
  });



});


