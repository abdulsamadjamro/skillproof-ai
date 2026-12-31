import {CareerMembership,CareerProfile,CareerCohort,CareerOrganization} from '../models/Career.js';
import {approvedOrg} from '../services/careerService.js';
import { UniversityInstitution } from '../models/UniversityInstitution.js';
import { User } from '../models/User.js';
import { Application } from '../models/Application.js';
import { SkillGapReport } from '../models/SkillGapReport.js';
import { Opportunity } from '../models/Opportunity.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export async function getUniversityDashboard(req, res, next) {
  try {
    if (!req.user.universityId) {
      return sendError(res, 403, 'University account is not bound to an institutional profile.');
    }

    const institution = await UniversityInstitution.findById(req.user.universityId).populate(
      'authorizedCompanies',
      'name email profile.companyName profile.sector'
    );
    if (!institution) {
      return sendError(res, 404, 'University institution record not found.');
    }

    await approvedOrg(req.user);
    const cohorts=await CareerCohort.find({owner:req.user._id,institution:req.user.universityId,active:true}).select('_id');
    const memberships=await CareerMembership.find({cohort:{$in:cohorts.map(c=>c._id)},active:true}).select('student');
    const consents=await CareerProfile.find({owner:{$in:memberships.map(m=>m.student)},campusConsent:true}).select('owner');
    const students=await User.find({_id:{$in:consents.map(c=>c.owner)},role:'student'}).select('name profile.title profile.targetRole');
    const applications=await Application.find({studentId:{$in:students.map(s=>s._id)}}).select('status studentId');
    const approvedCompanies=await CareerOrganization.find({owner:{$in:institution.authorizedCompanies.map(c=>c._id)},role:'company',status:'approved'}).select('owner');
    const authorizedOpportunities=await Opportunity.find({status:'open',companyId:{$in:approvedCompanies.map(c=>c.owner)}}).select('title companyName type domain stipend deadline');
    const scopedReports=[];
    const meanReadiness=null;
    return sendSuccess(res, 200, {
      institution: {name:institution.name,location:institution.location,domain:institution.domain},
      metrics: {
        enrolledStudentsCount: students.length,
        meanReadinessScore: meanReadiness,
        totalApplications: applications.length,
        interviewingOrOffered: applications.filter((a) =>
          ['Interviewing', 'Offer'].includes(a.status)
        ).length,
        skillGapReportsCount: scopedReports.length,
      },
      students,
      applications: applications.map(a=>({status:a.status})),
      skillGapReports: scopedReports,
      authorizedCollaborations: authorizedOpportunities,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateUniversitySettings(req, res, next) {
  try {
    if (!req.user.universityId) {
      return sendError(res, 403, 'University account is not bound to an institutional profile.');
    }

    const institution = await UniversityInstitution.findById(req.user.universityId);
    if (!institution) return sendError(res, 404, 'Institution not found.');

    await approvedOrg(req.user);
    const { location, settings } = req.body;
    if (location !== undefined) institution.location = location;
    if (settings && typeof settings === 'object') {
      if (typeof settings.allowEmployerDiscovery === 'boolean') {
        institution.settings.allowEmployerDiscovery = settings.allowEmployerDiscovery;
      }
      if (typeof settings.ssoEnabled === 'boolean') {
        institution.settings.ssoEnabled = settings.ssoEnabled;
      }
      if (['csv', 'json'].includes(settings.accreditationExportFormat)) {
        institution.settings.accreditationExportFormat = settings.accreditationExportFormat;
      }
    }

    await institution.save();
    return sendSuccess(res, 200, institution, 'University institutional settings updated.');
  } catch (err) {
    return next(err);
  }
}
